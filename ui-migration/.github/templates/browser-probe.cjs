#!/usr/bin/env node
/*
 * Browser probe for the OneCX test page: measures what a screenshot cannot prove.
 *
 * Usage (run from anywhere, the test page must be served):
 *   node browser-probe.cjs <url> [--widths 1280,900,600] [--click "<button text>"] [--wait 6000]
 *
 * Needs Playwright from the browser-check setup (~/.cache/onecx-test/tools). Exit code 1 when a problem is reported.
 * Reports per viewport width: console/page/network errors, horizontal overflow, broken images, links underlined,
 * utility classes that did not take effect (transparent background, no border, colour equal to the parent,
 * arbitrary [var(--...)] values that resolve to nothing) and how each label/input pair is laid out.
 */
const os = require('os');
const path = require('path');
const { chromium } = require(
  path.join(os.homedir(), '.cache/onecx-test/tools/node_modules/playwright'),
);

const args = process.argv.slice(2);
const url = args[0];
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
if (!url || url.startsWith('--')) {
  console.error(
    'usage: node browser-probe.cjs <url> [--widths 1280,900,600] [--click "<text>"] [--wait 6000]',
  );
  process.exit(2);
}
const widths = opt('--widths', '1280,900,600').split(',').map(Number);
const clickText = opt('--click', null);
const wait = Number(opt('--wait', 6000));

const probe = () => {
  const all = [];
  const walk = (root) => {
    root.querySelectorAll('*').forEach((e) => {
      all.push(e);
      if (e.shadowRoot) walk(e.shadowRoot);
    });
  };
  walk(document);
  const problems = [];
  const label = (e) =>
    `<${e.tagName.toLowerCase()} class="${(e.getAttribute('class') || '').slice(0, 70)}">`;
  const base = (c) => (c.includes(':') ? null : c.replace(/^tw-/, ''));
  const colourText =
    /^text-(?!xs$|sm$|base$|lg$|xl$|\d?xl$|left$|center$|right$|justify$|start$|end$|wrap$|nowrap$|balance$|pretty$|ellipsis$|clip$|opacity|\[\d)/;
  const bgColour =
    /^bg-(?!opacity|clip|no-repeat|center|cover|contain|fixed|local|scroll|none|gradient|origin|repeat|auto|\[url)/;
  for (const e of all) {
    const cls = (e.getAttribute && e.getAttribute('class')) || '';
    if (!cls || e.closest('svg')) continue;
    const cs = getComputedStyle(e);
    for (const raw of cls.split(/\s+/)) {
      const m = raw.match(/\[var\((--[\w-]+)/);
      if (m && !cs.getPropertyValue(m[1]).trim())
        problems.push(`UNDEFINED THEME VARIABLE ${m[1]} in ${label(e)}`);
      const c = base(raw);
      if (!c) continue;
      if (
        bgColour.test(c) &&
        cs.backgroundColor === 'rgba(0, 0, 0, 0)' &&
        !/^bg-(transparent|current)/.test(c)
      )
        problems.push(`TRANSPARENT BACKGROUND (${raw}) in ${label(e)}`);
      if (
        /^border(-[0-9])?$/.test(c) &&
        (cs.borderTopStyle === 'none' || cs.borderTopWidth === '0px')
      )
        problems.push(`NO BORDER (${raw}) in ${label(e)}`);
      if (
        colourText.test(c) &&
        e.parentElement &&
        cs.color === getComputedStyle(e.parentElement).color
      )
        problems.push(`COLOUR NOT APPLIED? (${raw}) same as parent in ${label(e)}`);
    }
    if (e.tagName === 'A' && /\bp-button\b/.test(cls) && cs.textDecorationLine !== 'none')
      problems.push(`LINK UNDERLINED ${label(e)} (test page THEME must be 'onecx')`);
    if (e.tagName === 'IMG' && e.complete && e.naturalWidth === 0)
      problems.push(`BROKEN IMAGE ${e.getAttribute('src')}`);
  }
  const overflow = document.documentElement.scrollWidth - window.innerWidth;
  if (overflow > 1) problems.push(`HORIZONTAL OVERFLOW ${overflow}px`);
  const pairs = [];
  for (const l of all.filter((e) => e.tagName === 'LABEL' && e.getAttribute('for'))) {
    const input = all.find((e) => e.id === l.getAttribute('for'));
    if (!input) continue;
    const a = l.getBoundingClientRect(),
      b = input.getBoundingClientRect();
    const sameLine = a.top < b.bottom && b.top < a.bottom;
    pairs.push([l.getAttribute('for'), sameLine ? 'beside' : 'stacked', Math.round(b.width)]);
  }
  return { problems, pairs, elements: all.length };
};

(async () => {
  const browser = await chromium.launch();
  const failures = new Set();
  const byWidth = {};
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on(
      'response',
      (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()} ${r.url().slice(0, 120)}`),
    );
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(wait);
    if (clickText) {
      await page
        .getByText(clickText, { exact: false })
        .first()
        .click()
        .catch((e) => errors.push('click failed: ' + String(e).slice(0, 100)));
      await page.waitForTimeout(1500);
    }
    const r = await page.evaluate(probe);
    byWidth[width] = r;
    r.problems.forEach((p) => failures.add(`[${width}px] ${p}`));
    [...new Set(errors)].forEach((e) => failures.add(`[${width}px] ERROR ${e}`));
    if (r.elements < 80)
      failures.add(
        `[${width}px] PAGE LOOKS EMPTY (${r.elements} elements): wrong route or app not loaded`,
      );
    await page.close();
  }
  await browser.close();
  console.log(`url: ${url}`);
  const layouts = new Map();
  for (const w of widths)
    for (const [id, state, inputW] of byWidth[w].pairs) {
      const row = layouts.get(id) || {};
      row[w] = row[w] || `${state} ${inputW}px`;
      layouts.set(id, row);
    }
  const changing = [...layouts].filter(([, row]) => new Set(Object.values(row)).size > 1);
  console.log(
    `\nlabel/input pairs: ${layouts.size}; layout changes with the width for ${changing.length}:`,
  );
  for (const [id, row] of changing.slice(0, 20))
    console.log(`  ${id}: ${widths.map((w) => `${w}px ${row[w]}`).join(' | ')}`);
  console.log(`\nPROBLEMS: ${failures.size}`);
  [...failures].slice(0, 60).forEach((f) => console.log('  ' + f));
  process.exit(failures.size ? 1 : 0);
})();
