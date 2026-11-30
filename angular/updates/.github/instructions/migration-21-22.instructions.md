---
name: Angular 21 to 22 Migration Data
description: Version-specific URLs, version mappings, and known issues for Angular 21 → 22 (OneCX UI libraries v9, PrimeNG → Optimus UI, PrimeFlex → Tailwind CSS v4). Referenced by migration-rules.instructions.md.
---

# Angular 21 → 22 Migration Data

<!--
  This file contains ALL version-specific data for Angular 21 → 22.
  It is NOT auto-injected (no applyTo). Agents read it on-demand.
  To support a new migration: copy this file, rename, fill in new data.

-->

## Migration Path

- **Angular**: 21 → 22 (placeholders `{{x}}` = 21, `{{y}}` = 22)
- **OneCX UI libraries**: v8 → v9 (required part of the Angular 22 upgrade, not a standalone migration)
- **UI library (`{{ui-library}}`)**: **Optimus UI** — the library the `@onecx/*` v9 libraries are built on
  - `{{ui-library-source}}`: **detected, not assumed** — PrimeNG ^21 (`{{ui-x}}` = 21), OR Optimus UI ^1 if the developer already migrated the app independently, OR mixed
  - `{{ui-library}}` target: Optimus UI v1 (`@openng/optimus-ui`, latest stable 1.x, Angular 21 compatible) as an intermediate step (skipped when already on Optimus v1), then v2 (latest stable 2.x, Angular 22 compatible) (`{{ui-y}}` = 2)
- **Utility CSS**: PrimeFlex → Tailwind CSS v4 (may already be done by the developer — see "Source Detection")
- The prompt-provided `ui-library` values take precedence over the defaults in this file.

### Source Detection (planner, Phase 1 — record result in MIGRATION_PROGRESS.md header)

Decide from the **target** library declared in the app's own `package.json`, never from `primeng`/`primeicons`/`primeflex`: OneCX v8 libraries peer-depend on them, so they stay installed until the v9 bump.

| Target declared in app's `package.json` | State                           | Effect on the plan                                                                                                                                                               |
| --------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@openng/optimus-ui` absent             | PrimeNG (not migrated)          | Optimus v1 codemod task (phase per the index page)                                                                                                                               |
| `@openng/optimus-ui` ^1                 | Optimus UI 1 (already migrated) | Optimus v1 task likely `[-]`; executor still greps the app's own code for leftover PrimeNG imports (`from 'primeng`, `@primeng/`, `@primeuix/`, `providePrimeNG`) and fixes them |
| `@openng/optimus-ui` ^2                 | Already on target               | Optimus v1 and v2 package steps likely `[-]`; still verify                                                                                                                       |
| `tailwindcss` ^4                        | Tailwind (already migrated)     | Do not redo the class migration; keep the existing prefix (e.g. a temporary `tw-`); verify no `primeflex` imports in the app's own styles                                        |
| `tailwindcss` absent                    | PrimeFlex (not migrated)        | Move the app's own PrimeFlex usage (if any)                                                                                                                                      |
| Contradicts the prompt                  | —                               | STOP and ask the developer                                                                                                                                                       |

If the app has its own Tailwind, always check: `@onecx/build-utils/plugins/tailwind-postcss` in `postcss.config.json` with `@tailwindcss/postcss` installed, and `MergeGlobalCssPlugin` in the microfrontend `webpack.config.js`.

## Documentation Sources

### OneCX Docs MCP

- **available**: true
- **Mcp tool**: about_onecx
- **start-query**: "Angular 22 migration"
- **fallback-url**: https://onecx.github.io/docs/documentation/current/onecx-portal-ui-libs/migrations/angular-22/index.html
- **note**: The guide is marked work-in-progress (Angular 22 / OneCX v9 not final). Re-fetch pages at execution time — never rely on cached content.

### UI Library Docs — Optimus UI (`{{ui-library}}`)

- **available**: false (no Optimus UI MCP exists — verified: `@openng/mcp` is not published on npm)
- **Source of truth**: web fetch of the official docs (fall back to `curl`)
- **installation**: https://optimus.openng.org/installation
- **update guide (ng update, v1 → v2)**: https://optimus.openng.org/migration/update
- **from PrimeNG (codemod, v1)**: https://v1.optimus.openng.org/migration/primeng
- **tailwind**: https://optimus.openng.org/tailwind
- **styled theming**: https://optimus.openng.org/theming/styled
- **configuration**: https://optimus.openng.org/configuration
- **icons**: https://optimus.openng.org/icons
- **release notes**: https://github.com/openng-org/optimus-ui/releases
- **version map**: Optimus UI v1 ↔ Angular 21, v2 ↔ Angular 22 (each major targets one Angular major)

### PrimeNG MCP (OLD side only)

- **available**: true
- **Mcp tool**: primeng
- **start-query**: "PrimeNG component API"
- **migration-tools**: `migrate_v20_to_v21` is the newest known tool; if the installed `@primeng/mcp` exposes `migrate_v21_to_v22`, it is informational only (the app does NOT move to PrimeNG 22 — it moves to Optimus UI)
- **fallback-url**: https://primeng.dev/migration/v22 (informational: PrimeNG v22 deprecations/removals; Optimus UI v1 mirrors PrimeNG v21 APIs)
- **use**: confirm what the OLD PrimeNG usage does before it is renamed to Optimus UI. Optimus UI keeps `p-*` selectors and `pi-*` icon classes.

### Angular CLI MCP

- **available**: true
- **Mcp tool**: angular-cli
- **start-query**: "Angular 22 update guide"
- **key-tools**: get_best_practices, search_documentation (pass `version: 22`), list_projects, run_target / build / test validation
- **fallback-url**: https://angular.dev/update-guide?v=21.0-22.0&l=3
- **use**: official Angular 21 → 22 steps (the OneCX index points to this guide for non-Nx workspaces and for extra Nx steps)

### Tailwind MCP

- **available**: true
- **Mcp tool**: tailwind
- **start-query**: "Tailwind CSS v4 utilities"
- **url**: https://mcp.tailwind.ai (remote HTTP server)
- **fallback-url**: https://tailwindcss.com/docs
- **use**: PrimeFlex → Tailwind CSS v4 utility lookups. Companion skills (optional): `npx @tailwind-app/skills`

### Angular Material Blocks MCP (ngm-dev-blocks)

- **available**: conditional
- **Mcp tool**: ngm-dev-blocks
- **condition**: ONLY if the workspace uses Angular Material (`@angular/material` in package.json). NOT used for the Optimus UI path.
- **key-tools**: get-all-block-names, generate-angular-material-block, setup-angular-material-blocks

### Nx MCP

- **available**: false
- **Mcp tool**: mcp_nx
- **start-query**: "Nx Angular migration guide"
- **fallback-url**: https://nx.dev/docs/technologies/angular/guides/angular-nx-version-matrix
- **migrate docs**: https://nx.dev/docs/guides/tips-n-tricks/advanced-update
- **condition**: Only if workspace uses Nx (nx.json present)

### NPM Sentinel MCP

- **available**: true
- **Mcp tool**: npm-sentinel
- **start-query**: N/A — used for package intelligence
- **key-tools**: npmLatest, npmVulnerabilities, npmDeprecated, npmDeps, npmVersions, npmSize

### Documentation Fallback Priority

1. MCP servers (if available = true above)
2. Fallback URLs (listed in MCP sections above)
3. `node_modules/<package>/CHANGELOG.md`

### Phase B Defaults

- **Default phase B ownership**: assistant
- **Default approval response**: Yes (proceed with upgrade)

## Target Versions

<!-- Versions below are the floors quoted by the OneCX Angular 22 guide pages, NOT install targets: resolve the latest stable in range at execution time (re-verify at planning time). Exact pins (no caret) are the only values to use literally. -->

- @angular/\*: ^22.2.3
- @angular-devkit/build-angular: **22.2.3 exact (no caret)**
- webpack: **5.111.0 exact (no caret)**
- typescript: ~6.0.2 (Angular 22 accepts >=6.0.0 <6.1.0)
- zone.js: ~0.16.0
- nx, @nx/\*: 23.x (if applicable); `@onecx/nx-plugin` Nx 23 line (not on the public npm registry — install from the registry the `@onecx/\*` packages come from)
- Node.js minimum: ^22.22.3 || ^24.15.0 || >=26.0.0 (Node 20 NOT supported)
- @onecx/\*: `^9` (docs say `^9.0.0` as a floor — resolve the latest stable 9.x at execution time, see "Determine Stable Release"; `@onecx/build-utils` ≥ 9.2.0 when the Tailwind PostCSS plugin is used)
- @openng/optimus-ui: latest stable 1.x before the Angular bump → latest stable 2.x at the OneCX v9 bump (docs floors `^1.0.2` / `^2.0.2`; resolve via `npm view @openng/optimus-ui versions`, never `rc`/`next`)
- @openng/icons: latest stable 1.x (docs floor `^1.0.0`)
- @openng/optimus-ui-themes / -locale: same version as `@openng/optimus-ui` (all `@openng/optimus-ui*` packages are released together)
- Tailwind CSS: latest stable 4.x (`@tailwindcss/postcss` on the same version when the app runs its own Tailwind pipeline)

## UI Library Intermediate Guides

- Step 1 (still Angular 21, only if source is PrimeNG or mixed): PrimeNG → Optimus UI v1 — `ng generate @openng/optimus-ui@1:migrate-from-primeng` (flags: `--skip-install`, `--force`); guide: https://v1.optimus.openng.org/migration/primeng
- Step 2 (OneCX v9 bump, Angular 22): Optimus UI v1 → v2 — `ng update @openng/optimus-ui@2` or the explicit `npm install` list documented on the "Update the OneCX UI libraries to v9" page; guide: https://optimus.openng.org/migration/update
- PrimeNG v22 (informational only, NOT a target): https://primeng.dev/migration/v22

## Known Breaking Changes

<!-- List version-specific breaking changes discovered during planning -->

- [Add entries here during Phase 1 documentation discovery]

## Version-Specific Workarounds

<!-- Known issues and their fixes for this migration path -->

- [Add entries here as discovered during execution]

## @onecx Package Version Map

| Package                               | Documented Version                    | Notes                                                                         |
| ------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| @onecx/\* (all used)                  | `^9` (docs: `^9.0.0` floor)           | Resolve latest stable 9.x; Update OneCX UI libraries to v9                    |
| @onecx/build-utils                    | ^8 (pre-upgrade, dev dependency) → ^9 | Shared MF config helpers; ≥ 9.2.0 for Tailwind PostCSS / MergeGlobalCssPlugin |
| @onecx/nx-plugin                      | Nx 23 line (not `^9`)                 | Versioned independently; private registry                                     |
| @onecx/nx-migration-utils, @nx/devkit | uninstall after migration             | Mandatory cleanup (NX only)                                                   |
| [package]                             | [version]                             | [source page]                                                                 |

## Special Migration Rules (Angular 21 → 22 Specific)

These rules apply specifically to the Angular 21 → 22 migration path:

- **Order and phase placement come from the fetched OneCX index page** ("before upgrading" / "Upgrade to Angular 22" / "after upgrading"). Re-read it at planning time; the guide is still work-in-progress.
- **Keep `primeng` installed until the v9 step**: OneCX v8 libs peer-depend on it and consume it from the shared scope. `primeng` and `@openng/*` coexist until the v9 bump; the module-federation `primeng` shared scope stays until then.
- **Do NOT remove `primeicons`/`primeflex` early**: remove `primeng`, `primeflex`, `primeicons`, `primelocale`, `@primeng/*`, `@primeuix/*` only in the v9 step, and only after checking remaining consumers.
- **Exact pins**: `@angular-devkit/build-angular` `22.2.3` and `webpack` `5.111.0` — no caret.
- **Angular, @onecx, ngrx, @openng version caret**: MUST keep caret (`^`) in package.json for `@angular/*` packages (module federation needs compatible ranges); the two exact pins above are the only exception.
- **Styles handling**: Apply styles.scss changes exactly as documented. If conflict between Nx styles array and Sass @import → STOP and ask which pattern to use.
- **Icons**: Optimus UI keeps the `pi pi-*` class names. Import ONE icon font stylesheet only — importing both PrimeIcons and `@openng/icons` CSS causes a `.pi` font clash. Decide against the installed OneCX libs' stylesheet imports and record it in the Decision Log.
- **package-lock.json**: Delete and regenerate with `npm install` at major transition points (after Phase A packages, after Phase C packages) — prevents stale lock file conflicts.
- **Package delta audit (MANDATORY after every task that edits `package.json`)**: run `git diff <baseline-or-previous-commit> -- package.json` and record in MIGRATION_PROGRESS.md, for EVERY removed or added package: (1) why — doc page + H2, or "peer of `<pkg>@<ver>`" (`npm ls`, `peerDependencies`), or tool requirement; (2) usage evidence — grep of `src/`, `*.config.*`, `angular.json`, styles; (3) decision. A removal is allowed only if a fetched doc page mandates it for that exact package, or it has 0 usages and no remaining dependent. NEVER remove a package that is still imported/used, or that belongs to a "developer decision" item (`@angular/material`, `modify-source-webpack-plugin`), without the developer's answer quoted verbatim in the log.
- **Peer dependencies**: npm 7+ installs non-optional peers automatically — do not hand-add them to `devDependencies` as a precaution. Declare a package explicitly only if (a) app code/config imports it, (b) module federation must share it (then it MUST be in `dependencies`: `getOneCXSharedLibraryConfig(dependencies, …)` reads only `dependencies`), or (c) a OneCX/Angular tool requires it (list below).
- **Companion packages that must exist after the v9 move** (verify each in `package.json` after C.1/C.2): `@onecx/integration-interface` in `dependencies` (OneCX needs it shared; the test runner reports LOAD FAILED without it); `@openng/optimus-ui`, `@openng/optimus-ui-themes`, `@openng/optimus-ui-styled` (peer of `@onecx/angular-utils`, needed for `$dt`/`Theme`); `@angular/cdk`; `@onecx/build-utils` ^9 (devDependency, provides the `tailwind-postcss` and `merge-global-css` plugins); if the app runs its own Tailwind: `tailwindcss` ^4, `@tailwindcss/postcss`, `@openng/optimus-ui-tailwindcss`. Add `@openng/icons` only when the icon stylesheet is switched from primeicons; add `@openng/optimus-ui-locale` ONLY if locale files were imported before (no usage = do not add).
- **Tooling companions**: `ngx-build-plus` does not declare `@angular-devkit/core`; pin `@angular-devkit/core` to the same exact version as `@angular-devkit/build-angular` (`22.2.3`) in `devDependencies` instead of relying on a hoisted transitive. `MergeGlobalCssPlugin` needs `webpack-sources` (declare as devDependency). If Angular Material is retained: `@angular/material` (same range as `@angular/cdk`) + `modify-source-webpack-plugin`.
- **Clean-install gate**: after any lint/toolchain package bump run `rm -rf node_modules && npm install && npm run build`. A build that only passes with the old `node_modules` is a phantom-dependency bug (an old `angular-eslint` once hoisted `@angular-devkit/core` for `ngx-build-plus`).

## Task-Specific Applicability Rules

These rules MUST be followed when determining whether a task applies. The docs describe WHAT to do — these rules tell you HOW to check applicability. For EVERY task, independently search the ENTIRE codebase for ALL patterns listed below.

### Update Node.js to a version supported by Angular 22

- Search `.nvmrc`, `.node-version`, `package.json` (`engines`), CI workflows (`.github/`, `.gitlab-ci.yml`, `Jenkinsfile`), `Dockerfile*` for Node versions. Any value outside `^22.22.3 || ^24.15.0 || >=26` applies.

### Import shared library configuration helpers from @onecx/build-utils

- Search `getOneCXSharedLibraryConfig|getOneCXSharedRecommendations` in `webpack.config.*`, `module-federation.config.*` and all `.js/.ts/.mjs/.cjs` files. Any import from `@onecx/accelerator` applies.

### Migrate the application's own PrimeNG usage to Optimus UI v1

- First apply "Source Detection" above. If the app is already on Optimus UI v1 (no app-own PrimeNG imports left), the codemod does not apply: mark the task `[-]` only when grep for every pattern below returns 0 app-own hits, and record the `@openng/*` versions found. Then run the verification checks from the doc (imports resolve to `@openng/optimus-ui`, `provideOptimus(...)` instead of a direct `providePrimeNG(...)`).
- Search `primeng`, `@primeng/`, `@primeuix/`, `primeicons`, `primelocale`, `providePrimeNG`, `PrimeNG` in `.ts`, `.html`, `.scss`, `.json`, `.js`. Hits that exist only because OneCX v8 libs peer-depend on `primeng` (package.json peer/shared scope, node_modules) are NOT app-own usage.
- Prefer the documented codemod `ng generate @openng/optimus-ui@1:migrate-from-primeng`; review warnings it prints and finish them manually. Do NOT remove `primeng` in this task.
- Keep `p-*` selectors and `pi-*` classes unchanged.

### Upgrade the toolchain to Angular 22

- Detect Nx (`nx.json`). Nx: `nx migrate latest --interactive` → versions table → `npm install` → `nx migrate --run-migrations`. Non-Nx: official Angular update guide.
- Re-check the build-angular / webpack pins after every migrate step.
- Nx only: update `@onecx/nx-plugin` (Nx 23 line) first; at the very end `npm uninstall @onecx/nx-migration-utils @nx/devkit`. Angular CLI projects: do NOT run Nx migrate commands.

### Update the OneCX UI libraries to v9

- Update every used `@onecx/*` package to `^9` (resolve latest stable 9.x via npm — never a release candidate; `npm view <pkg> dist-tags`).
- Swap packages per the "Swap the component library packages" section; apply the OneCX-facing renames with grep proof (old names must return 0 hits).
- **Handoff items are obligations.** Items the UI migration's v9 handoff (`UI_MIGRATION_PROGRESS.md`) lists as removed, for example `AngularAcceleratorPrimeNgModule`, get the docs' replacement (`AngularAcceleratorOptimusModule` or the specific Optimus imports) in the listed files, then build. An old name with 0 hits and no handoff entry is `not-found`; do not infer removals from git history.
- Explicitly verify `p-dialog` / `DynamicDialog` header bindings.

### PrimeFlex to Tailwind CSS v4

- Apply "Source Detection" first. If `tailwindcss` ^4 is already declared by the app, do not redo the class migration; verify instead: no `primeflex` imports in the app's own styles, no unconverted PrimeFlex-only classes the OneCX `tailwind.css` does not emit, and the PostCSS plugin wiring below. Mark `[-]` only with grep evidence for every sub-step.
- Search `primeflex` imports and PrimeFlex utility classes in templates/styles. If the app does not run its own Tailwind and has no PrimeFlex usage, nothing is required (OneCX's compiled `assets/tailwind.css` is consumed as before). If it has its own Tailwind, wire `@onecx/build-utils/plugins/tailwind-postcss` in `postcss.config.json` and install `@tailwindcss/postcss`.
- After PrimeFlex is uninstalled, run the dead-class check (`node templates/dead-class-check.cjs dist/<project>/styles.css --src src/app`, without `--primeflex`) and fix every `UNDEFINED`, `CONFLICT` and `THEME VARIABLE` entry. Classes the earlier UI migration missed (for example a `max-w-*` or rem-size class) kept working only while PrimeFlex was installed. A grep sample for bare PrimeFlex tokens is not sufficient.
- In a microfrontend/module-federation build: add `MergeGlobalCssPlugin` (`@onecx/build-utils/plugins/merge-global-css`, `bundles: ['styles', 'tailwind']` is the default) to `webpack.config.js`.
- The plugin itself emits the final `styles.css` (styles + tailwind). Any other step that renames, moves, copies or rewrites the built stylesheet output will overwrite or bypass the merged file and drop every Tailwind utility. Search for such steps in ALL places an app may have them: `package.json` scripts (`postbuild`, `prebuild`, `build*`, custom scripts; the common legacy form is `mv "$(find dist/<project> -name 'styles.*.css' ...)" dist/<project>/styles.css`, but paths and commands vary per app), `angular.json`, `Dockerfile*`, CI files, nginx/helm configs and any `scripts/` folder. For each hit decide with evidence: remove it if the plugin now produces the same file name it creates; keep it only if it does something the plugin does not, and then make sure it does not touch `styles.css`. Also check that every consumer of the stylesheet (nginx, Dockerfile, shell loading) still finds `styles.css`. Verify after the build that `dist/**/styles.css` contains the content of every emitted `tailwind.*.css` bundle.
- Tailwind v3 leftovers apply only if the app ran Tailwind v3 before: replace `tailwind.config.js` and the `@tailwind` directives with the v4 CSS entry only after the v4 pipeline builds; if the app had no Tailwind config, there is nothing to remove.

### Set shareScope values everywhere (STRICT, never a developer question)

- The share scope name follows the Angular major (`angular_21` → `angular_22`). Take the exact name from the target docs page that sets the `shareScope` and record that page.
- Search the WHOLE repository, excluding `node_modules`, `dist`, `.angular`, lock files and historical progress or log files: `grep -rnE "angular_[0-9]+" .` plus `shareScope`, `share_scope`, `shareScopeMap`. This covers `module-federation.config.*`, `webpack.config.*`, Helm values and templates, nginx, Docker and CI files, scripts, `src/**` (including diagnostic or demo code such as a probe that lists `scopes = ['angular_21']`), tests, READMEs and comments.
- Update EVERY hit that names the old scope in the same task, comments and demo code included. "Harmless" and "demo only" are not reasons to keep a stale scope; do not ask the developer whether to leave one.
- Read each hit before editing; do not touch text that only contains the same digits.
- Done when the same grep for the old scope returns 0 hits. Paste the output.

### Update Component Imports

- For EACH section in the doc, search `.ts` files for imports of the listed component/service/directive names from the OLD package.
- If ANY import from a section is found → apply that entire section.
- Check each section independently — one section being N/A does NOT mean others are.

### Update Packages

- Check for the latest stable release of the target version.
  Example: for `@onecx/*` we upgrade to `^9` so resolve the latest stable 9.x.y.

### Post‑Migration Import Corrections

- Strictly follow the source documentation for any component, service, or directive import changes.

## Optimus UI-Specific Migration Notes (PrimeNG v21 → Optimus UI v1 → v2)

- There is NO Optimus UI MCP. Fetch the docs listed under "UI Library Docs — Optimus UI" and re-read them at execution time.
- Use the PrimeNG MCP only to understand the OLD usage being renamed.
- For any `{{ui-library}}`-related error:
  1. Trace renamed, removed, or replaced APIs directly in `node_modules/@openng/optimus-ui`.
  2. Compare against the OLD API in `node_modules/primeng` while it is still installed.
  3. **DO NOT assume anything** — verify via official docs, release notes and source inspection.
- Record exact installed majors of `@angular/core`, `@onecx/*`, `@openng/optimus-ui`, `primeng` in MIGRATION_PROGRESS.md before planning UI tasks.

## Cleanup of temporary v8 workarounds (task placed STRICTLY before Final Verification)

A prior `ui-migration` agent run (`UI_MIGRATION_PROGRESS.md` in the repo root) adds temporary fixes/workarounds to keep Optimus UI stable on OneCX v8 (theme adapter, `tw-` utility prefix, Tailwind plugin/config, legacy PrimeNG/PrimeFlex/PrimeIcons dependencies/styles, federation entries). They must be removed after the move to OneCX v9 / Angular 22, before handover.

- **Planner:** create this cleanup task immediately BEFORE the `Final Verification and Validation` task (after all other tasks). If `UI_MIGRATION_PROGRESS.md` exists, read its "Remove after Angular 22 / OneCX v9 upgrade" checklist (and any v9 cleanup handoff) and extract each remove/replace/retain item as a sub-step with its condition. Create the task even if the file is missing.
- **Executor:** if `UI_MIGRATION_PROGRESS.md` does NOT exist → mark the task `[-]` (not applicable) with that evidence and move on. Otherwise, for each item: verify its condition now holds on the installed v9 stack (`npm ls`, stylesheet imports, source/runtime grep), then remove/replace it, or retain it with evidence if the condition is unmet. Never use a blanket "remove PrimeNG". Record each item's outcome in MIGRATION_PROGRESS.md and tick it off in the `UI_MIGRATION_PROGRESS.md` checklist.
- The cleanup must be finished before the handover; Final Verification fails if a temporary v8 item remains without a recorded reason.
- Items that `UI_MIGRATION_PROGRESS.md` marks as a **developer decision** (Angular Material/CDK residue: the Material feature module, its routes and overview entry, `modifyMaterialPlugin`/`modify-source-webpack-plugin`, the `OverlayContainer` → `OnecxOverlayContainer` provider, the Material prebuilt theme import) are NEVER removed on the agent's own judgement. Ask the developer; only an explicit answer, quoted with its source in the log, counts. Default when unanswered: RETAIN (and keep `@angular/material` ^22, the webpack patch and the provider). Removing a page, section or route is a feature removal and must be reported as such.
- Besides the checklist items, always check these (they are easy to miss): (a) any script, Dockerfile, CI or nginx step that renames or rewrites built `styles.*.css` (see the MergeGlobalCssPlugin rule above); (b) v3-only workarounds such as `border-solid box-border` next to `border`, redundant in Tailwind v4; (c) PrimeFlex classes that only worked while PrimeFlex was installed (dead-class check); (d) the packages to add at v9 listed under "Special Migration Rules".

## Final Verification and Validation

- Strictly follow the source documentation for any component, service, or directive import changes.
- The cleanup task ("Cleanup of temporary v8 workarounds") is `[x]` or `[-]` before this task starts.
- `grep -r` for `primeng|primeicons|primeflex|@primeng/|@primeuix/|primelocale` across the repo (excluding `node_modules`) → 0 hits in code, config, styles and `package.json`, unless a documented consumer still requires it (record each exception with evidence).
- `npm ls @angular-devkit/build-angular webpack` → exactly `22.2.3` and `5.111.0`, no nested newer copies.
- Module-federation build resolves `webpack/lib/util/memoize` without errors.
- Old OneCX names/renames recorded during planning (see "Known Breaking Changes") → 0 hits.
- No `angular_21` string left anywhere in the repo (`grep -rn angular_21`, excluding `node_modules`, `dist`, `.angular`, lock files, progress files): 0 hits.
- `shareScope: angular_22` in every Helm microfrontend spec; target Shell ≥ 3.10.0.
- Visually smoke-test the app (dialogs/DynamicDialog header, icons render — a single icon font only, theme colors unchanged).
- Run the full build → lint → test and compare with the Phase 1 baseline, then the browser check (`migration-browser-check.instructions.md`).
- Package audit table exists for every `package.json` change; every package imported in `src/` or config is declared; `rm -rf node_modules && npm install && npm run build` passes.
- Dead-class check (`templates/dead-class-check.cjs`) on the final build: all lists empty (`UNDEFINED`, `CONFLICT`, `THEME VARIABLE`).
- Every route and page of the baseline routing configuration still exists, unless removal was approved by the developer.
- `dist/**/styles.css` contains the `tailwind.*.css` bundle; built `remoteEntry.js` has `@angular/*` shared entries with `singleton: true` (set with the `configCallback` option of `getOneCXSharedLibraryConfig` for apps loaded into the Shell).
- If the browser check is BLOCKED, the overall status is PARTIAL, never Complete.

## Determine Stable Release (^9 vs ^22 Handling)

When documentation specifies a version range, **resolve to the latest STABLE release only**.
| Docs Says | Meaning | Resolution | Command |
|-----------|---------|------------|---------|
| `^22` | Latest 22.x | e.g. 22.2.3 | `npm view @angular/core dist-tags` |
| `^22.2.3` | Latest 22.x ≥ 22.2.3 | Use latest stable in range | `npm view @angular/core versions` |
| `~6.0.2` | Latest 6.0.x | Patch updates only | `npm view typescript versions` |
| `22.2.3` / `5.111.0` | Exact version | Pin exactly (no caret) | — |
| `>=22` | At least 22.0.0 | Latest 22.x | Use latest stable |
| `^9` (single digit) | Latest 9.x | Resolve via npm — **never** `rc` tags | `npm view <pkg> dist-tags` |
| (not specified) | Unknown | **ASK USER** | “Docs don’t specify version” |

- **NEVER** use the `@latest` tag (may resolve to beta/RC; for `@onecx/*` the `latest` tag can still point to v8 and `rc` to a 9.0.0 release candidate — read the `main`/stable dist-tag or the versions list).
- **NEVER** use an unresolved caret in install commands.
- If a stable release cannot be confirmed → **SKIP the package** (keep current; do not break the build).

## Common Real‑World Patterns

These patterns apply to OneCX Angular 21 → 22 migrations:

- If any of the patterns below are found in the codebase, they **MUST be applied**.
- **Detection of a pattern makes it compulsory**, regardless of whether the migration guide explicitly calls it out.

```text
Pattern 1: Shared config helpers
  Old: require('@onecx/accelerator')   // getOneCXSharedLibraryConfig
  New: require('@onecx/build-utils')

Pattern 2: Permission mapping
  Common mistake: Mapping everything to #DELETE or #EDIT
  Correct mapping: #SEARCH, #IMPORT, #EXPORT, #EDIT as per action
```

If task relates to above patterns:

1. Search workspace for existing example
2. Copy pattern structure
3. Verify imports and paths match
4. Update MIGRATION_PROGRESS.md with reference
