#!/usr/bin/env node
/*
 * Class check: finds utility classes used in templates that no built CSS defines,
 * PrimeFlex classes that are still in markup (they keep working only while PrimeFlex is installed),
 * and three conversion defects that the build cannot see:
 *   CONFLICT        one class attribute carries two utilities of the same property and variant (`tw-w-full tw-w-[30rem]`)
 *   LOST BREAKPOINT a file has fewer `sm:|md:|lg:|xl:|2xl:` tokens than in the --baseline git ref (needs --baseline)
 *   THEME VARIABLE  an arbitrary `[var(--p-...)]` value; palette variables such as --p-orange-600 are not defined at runtime
 *
 * Usage (run in the app root, after `npm run build`):
 *   node dead-class-check.cjs <built-css> [--src src/app] [--prefix tw-] [--primeflex node_modules/primeflex/primeflex.css] [--baseline <git-ref>] [--ignore a,b]
 *
 *   <built-css>   emitted stylesheet, e.g. dist/<project>/styles.css (must contain the Tailwind output)
 *   --prefix      Tailwind prefix in templates (v3 hyphen form, e.g. tw-); variants are handled (md:tw-p-2)
 *   --primeflex   installed PrimeFlex css; with --prefix, any un-prefixed token defined there is a masked leftover
 *   --baseline    git ref of the app before the migration (for example the commit the migration branch started from)
 *   --ignore      comma list of tokens to accept (app-defined classes)
 *
 * Exit code 1 when something is reported. Library classes (p-*, pi-*, ocx-*, mat-*, cdk-*) are skipped.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const cssFile = args[0];
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i < 0 ? d : args[i + 1];
};
if (!cssFile || cssFile.startsWith('--')) {
  console.error(
    'usage: node dead-class-check.cjs <built-css> [--src src/app] [--prefix tw-] [--primeflex <css>] [--baseline <git-ref>] [--ignore a,b]',
  );
  process.exit(2);
}
const src = opt('--src', 'src/app');
const prefix = opt('--prefix', '');
const primeflex = opt('--primeflex', null);
const baseline = opt('--baseline', null);
const ignore = new Set((opt('--ignore', '') || '').split(',').filter(Boolean));

const selectors = (css) =>
  new Set(
    [...css.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)].map((m) => m[1].replace(/\\(.)/g, '$1')),
  );
const walk = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

const defined = selectors(fs.readFileSync(cssFile, 'utf8'));
const pf = primeflex ? selectors(fs.readFileSync(primeflex, 'utf8')) : new Set();
const isLib = (t) => /^(p-[a-z]|pi($|-)|ocx-|mat-|cdk-)/.test(t);

const attrRx = /\b(?:class|styleClass)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const bpRx = /^(sm|md|lg|xl|2xl):/;
const famRx =
  /^-?(w|h|min-w|max-w|min-h|max-h|gap-x|gap-y|gap|px|py|pt|pr|pb|pl|p|mx|my|mt|mr|mb|ml|m)-/;
const conflicts = [];
const themeVars = [];
const lostBreakpoints = [];
const bpCounts = (text) => {
  const c = {};
  for (const m of text.matchAll(attrRx))
    for (const t of (m[1] || m[2]).split(/\s+/)) {
      const v = t.match(bpRx);
      if (v) c[v[1]] = (c[v[1]] || 0) + 1;
    }
  return c;
};

const used = new Map(); // token -> files
for (const f of walk(src).filter((f) => /\.(html|ts)$/.test(f))) {
  const text = fs.readFileSync(f, 'utf8');
  if (baseline) {
    let before = null;
    try {
      before = execFileSync(
        'git',
        ['show', `${baseline}:${path.relative(process.cwd(), f).split(path.sep).join('/')}`],
        {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        },
      );
    } catch {
      /* file is new since the baseline */
    }
    if (before !== null) {
      const b = bpCounts(before);
      const n = bpCounts(text);
      for (const k of Object.keys(b))
        if ((n[k] || 0) < b[k])
          lostBreakpoints.push([`${k}: ${b[k]} -> ${n[k] || 0}`, new Set([path.relative(src, f)])]);
    }
  }
  for (const m of text.matchAll(attrRx)) {
    const tokens = (m[1] || m[2]).split(/\s+/).filter(Boolean);
    const seen = new Map();
    for (const t of tokens) {
      if (t.includes('{{') || t.includes('[(') || ignore.has(t)) continue;
      if (/\[var\(--p-/.test(t)) themeVars.push([t, new Set([path.relative(src, f)])]);
      const parts = t.split(':');
      const base = parts.pop();
      const bare = prefix && base.startsWith(prefix) ? base.slice(prefix.length) : base;
      const fam = bare.match(famRx);
      if (fam && !isLib(base) && (!prefix || base.startsWith(prefix))) {
        const key = `${parts.join(':')}|${fam[1]}`;
        if (seen.has(key))
          conflicts.push([`${seen.get(key)} + ${t}`, new Set([path.relative(src, f)])]);
        else seen.set(key, t);
      }
      (used.get(t) || used.set(t, new Set()).get(t)).add(path.relative(src, f));
    }
  }
}

const undefinedTokens = [];
const masked = [];
for (const [token, files] of used) {
  const base = token.split(':').pop();
  if (isLib(base)) continue;
  if (prefix && !base.startsWith(prefix) && pf.has(base)) {
    masked.push([token, files]);
    continue;
  }
  if (!defined.has(token)) undefinedTokens.push([token, files]);
}

const show = (title, list) => {
  console.log(`\n${title}: ${list.length}`);
  for (const [t, files] of list.sort())
    console.log(`  ${t}   (${[...files].slice(0, 3).join(', ')}${files.size > 3 ? ', ...' : ''})`);
};
console.log(`tokens checked: ${used.size}, selectors in css: ${defined.size}`);
show('UNDEFINED (no rule in built css)', undefinedTokens);
if (primeflex) show('PRIMEFLEX LEFTOVER (works only while PrimeFlex is installed)', masked);
show('CONFLICT (two utilities of one property and variant in one class attribute)', conflicts);
if (baseline)
  show(
    'LOST BREAKPOINT (fewer sm:/md:/lg:/xl: tokens than in the baseline; verify each)',
    lostBreakpoints,
  );
show('THEME VARIABLE (arbitrary [var(--p-...)]; use a Tailwind utility)', themeVars);
process.exit(
  undefinedTokens.length ||
    masked.length ||
    conflicts.length ||
    lostBreakpoints.length ||
    themeVars.length
    ? 1
    : 0,
);
