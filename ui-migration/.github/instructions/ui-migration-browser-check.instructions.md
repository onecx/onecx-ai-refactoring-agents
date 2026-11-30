---
description: 'Use at final verification of a PrimeNG to Optimus/Material migration to open the built remote app in a browser with the OneCX run-test-instance test page and report URLs and screenshots.'
---

# Browser check with the OneCX test page (final verification step)

Run this once at final verification, after `npm run build`, `npm run lint` and `npm run test` are green.
It shows the built app in a real browser and gives the user a URL to open. Do not ask the user about it.

## Strict rules (never relax)

1. **Mandatory.** The browser check is part of final verification. Never skip it, never record it as "not run", "stale" or "skipped", and never replace it with build/lint/test results.
2. **Always the latest release, freshly downloaded.** Every run downloads the latest `onecx/onecx-design-skills` release into a NEW `run.XXXXXXXX` folder (step 1). Never reuse an existing `~/.cache/onecx-component-tests/run.*` folder, never fall back to an older locally available runner, and never run any release other than the one `gh release view` reports now. After the download, `runner-release.txt` must equal that latest tag; report the tag.
3. **A denied or failing command is a blocker to resolve, not a reason to skip.** If a command is denied or fails: (a) apply the permission setup in section 0 and retry the same command; (b) for network errors retry up to 3 times; (c) if it still fails, stop, show the exact command and error, ask the developer once to approve or fix it, and wait. Do not finish the migration with this check unfinished and never write PASSED for it.
4. **Plain commands for the runner.** Run every runner command (`init`, `serve`, `check`, `stop`) as one plain command with the literal absolute path: no shell variables or aliases (no `T=...`), no loops, no `cd ... &&` chains, no pipes such as `| tail`. Run `check` once per route as separate commands. Permission rules can only match plain commands.
5. **The test page is the only visual check.** The URL given to the developer is always the test page (`http://localhost:<port>/test/...`). Never start `ng serve` / the devserver for a visual check and never report its URL: it has no Shell theme scope and no Shell global CSS, so colours, fonts and link styles differ from the Shell. Within one migration run, later checks may reuse the `run.*` folder this run downloaded (record its path in the progress file); a new run downloads again (rule 2).

## What it is

`run-test-instance` from `onecx/onecx-design-skills` loads the **built remote app** (`dist/**/remoteEntry.js`)
on a test page that plays the OneCX Shell (topics, user, permissions, theme) and answers BFF calls with mock
data. It is not a copy of the app's DOM or templates, and it is not the real Shell. The test page, mocks and
screenshots live in `~/.cache/onecx-test/<appId>/`, outside the repo. The repo stays unchanged.

## What the developer must have

- `gh` logged in (`gh auth status`) with access to `onecx/onecx-design-skills`, Node and npm. Nothing else:
  the agent installs the rest by itself (step 2 below), without asking.
- Playwright's own Chromium. The runner calls `chromium.launch()` with no `channel`, so it does NOT use
  the system Chrome. The runner never installs it; it only prints the install commands and exits. Step 2
  runs them for you, once per machine, into `~/.cache/onecx-test/tools` (about 400-700 MB, several minutes).
  Nothing is added to the app repo.
- A built app (`npm run build`), so `dist/**/remoteEntry.js` exists.

## What this check can and cannot show

- **It does show:** the app loads without errors, routes render, grid and flex layout, widths, padding,
  margins, gaps, fonts, icons, borders, rounded corners, colours from the app's own `styles.css`, button and
  input styling from the Optimus component styles, overlays appended to `body` or to the dynamic container
  (datepicker, select, multiselect, popover, menu, dialogs, drawer) and console or network errors. Colours and
  overlays are scoped like in the Shell (releases from v0.1.7).
- **It is not the real Shell.** Routing, federation and the Shell's own theme are simulated, and the Shell's
  scoping of dynamic content is imitated on the page (`reference.md`). A panel that looks right here can still
  differ in the real Shell, so keep the overlays on the Shell checklist.

These are limits of the test page, not app bugs. **Never change the app to make the screenshots look right**:
no hardcoded colours, no `--p-*` or `--op-*` variables, no `!important`, no extra CSS.

## 0. Permissions (check before step 1)

This check runs `gh`, `sha256sum`, `tar`, `node`, `npm` and `npx` and writes under `~/.cache/onecx-component-tests` and `~/.cache/onecx-test`. Copilot asks before running them unless a terminal approval rule matches. The rules for exactly these commands are in `.github/templates/vscode-settings.example.json` (`chat.tools.terminal.autoApprove`).

- Before step 1, merge those entries into the repo's `.vscode/settings.json` (create it if missing, keep existing keys). Workspace rules only apply to the deprecated Local harness: Copilot sessions read `chat.tools.terminal.autoApprove` from the developer's **User settings**.
- If a command still prompts or is denied in a Copilot session, follow strict rule 3: show the exact command and the block to add to User settings (the template content), ask the developer to add it or choose Always Allow, and wait. Do not skip the check.

## 1. Download the latest release and verify it

Always the latest release, never a checkout of `main`, never an older local copy (strict rule 2). Needs `gh auth status` logged in, Node and npm.
If the download or checksum fails, retry up to 3 times, then follow strict rule 3. Never run an unverified runner.

```bash
set -euo pipefail
mkdir -p "$HOME/.cache/onecx-component-tests"
WORK="$(mktemp -d "$HOME/.cache/onecx-component-tests/run.XXXXXXXX")"
TAG="$(gh release view --repo onecx/onecx-design-skills --json tagName --jq .tagName)"
ARCHIVE="$(gh release view "$TAG" --repo onecx/onecx-design-skills \
  --json assets --jq '.assets[].name | select(startswith("run-test-instance-") and endswith(".tar.gz"))')"
test -n "$ARCHIVE"
test "$(printf '%s\n' "$ARCHIVE" | wc -l)" -eq 1
gh release download "$TAG" --repo onecx/onecx-design-skills \
  --pattern "$ARCHIVE" --pattern SHA256SUMS --dir "$WORK"
(
  cd "$WORK"
  awk -v file="$ARCHIVE" '$2 == file { print; found++ } END { if (found != 1) exit 1 }' \
    SHA256SUMS > runner.sha256
  sha256sum --check --strict runner.sha256
  tar -xzf "$ARCHIVE" --no-same-owner --no-same-permissions
)
printf '%s\n' "$TAG" > "$WORK/runner-release.txt"
printf 'Work directory: %s\n' "$WORK"
```

Copy the printed `Work directory` path into every later command (shell variables may not survive between
tool calls). Read `$WORK/run-test-instance/SKILL.md`; read `reference.md` only if `check` reports a problem it
does not explain. Keep the whole folder, including `fonts/`. Below, `T` is only shorthand for
`node $WORK/run-test-instance/onecx-test.mjs`: when you run it, write the full literal path (strict rule 4). Run every `T` command from the app repo root.
Do not copy the runner into the repo.

Check that the downloaded `test.html` contains `data-app-styles` and `dynamicWrapperElement` (releases from v0.1.7 do; they load `styles.css` and scope body-appended overlays like the Shell). If not, the tag is older than the latest: re-download. Never patch the skill copy.

## 2. Run it

1. Build the app: `npm run build` (this repo uses the Angular CLI, not Nx, so ignore `nx build` in the skill).
2. Make sure Playwright and its Chromium exist. Run these two commands every time, one at a time, as plain
   commands (expand `$HOME` yourself). Each installs only what is missing and is quick when everything is there;
   the first Chromium download takes several minutes, so wait for it to finish. Do not ask the developer. They install
   into `~/.cache`, never into the repo. They also remove older Playwright browser builds in `~/.cache/ms-playwright`,
   so other tools on the machine that use an older Playwright will re-download theirs.

   ```bash
   npm install --no-save --prefix "$HOME/.cache/onecx-test/tools" playwright
   npx --prefix "$HOME/.cache/onecx-test/tools" playwright install chromium
   ```

   If a command fails (no network, no disk space), follow strict rule 3. The runner's own message
   `Playwright is not installed` also appears when only the browser download is incomplete; running these commands again fixes both.

3. `T init`. It must print `Test page: <file>` and the routes under `Other pages`. If it lists BFF operations,
   fill the `MOCKS` entries as `SKILL.md` step 3 says; with `BFF operations (0)` no mock data is needed.
4. `T serve` as a background process. Wait for `Test page: http://localhost:<port>/test`.
5. `T check /test/<route>` for each page that shows the migration work. Use the full app route, which includes
   the parent segment (for example `/test/primeng/datepicker`, `/test/primeng/select`, `/test/primeng/popover`). The `Other pages` list printed by `init` can omit the parent segment of nested lazy routes. A page that shows only the federation debug box and the Angular version box has the wrong route: take the full path from the app's own route configuration (the remote module routes and the feature routes), not from that list.
   Pass `--click "<button text>"` to open an overlay first. Done when it prints `App loaded: yes` and
   `OK: no problems found`; otherwise fix the first entry under `PROBLEMS` using the table in `SKILL.md`.
6. Leave the server running until you have reported, then `T stop`.

After `init`, open the test page file and set `THEME = 'onecx'` if `init` wrote `'none'`. `init` picks `'onecx'` only when the git remote is `github.com/onecx/`, so migration copies in other repositories get `'none'`; that page lacks the Shell's global link reset (`body a { text-decoration: none }`) and fonts, and every `<a class="p-button">` shows an underline that the Shell does not. Change THEME otherwise only when the user asks. `init` keeps THEME on re-runs.

## 2b. What to check on every page (edge cases)

`T check` gives a screenshot and the console errors. A screenshot cannot prove the cases below, so also run the probe from the flow's `templates/` folder as one plain command per route (literal paths, Playwright from step 2):

`node <templates>/browser-probe.cjs http://localhost:<port>/<full route> --widths 1280,900,600` (add `--click "<button text>"` to probe an open overlay)

It must print `PROBLEMS: 0`. A reported line is fixed in the app, or recorded in the progress file with the reason it is a test-page artefact; never ignored silently.

What to check, and what goes wrong when it is skipped:

1. **Right route, page not empty.** A page with only the federation debug box and the version box is the wrong route (probe: `PAGE LOOKS EMPTY`).
2. **Theme.** `THEME = 'onecx'` (step 2). Without it every `a.p-button` shows an underline that the Shell does not (probe: `LINK UNDERLINED`).
3. **Colours really applied.** A utility class can build, lint and render without effect: an arbitrary `[var(--p-...)]` whose variable is empty at runtime, a colour class missing from the Tailwind config, a transparent surface. Probe: `UNDEFINED THEME VARIABLE`, `TRANSPARENT BACKGROUND`, `COLOUR NOT APPLIED?`. Look at the screenshot for text and icon colours too.
4. **Borders, radius, shadows.** Probe: `NO BORDER` (a Tailwind v3 setup without preflight needs an explicit border style). Check rounded corners and shadows by eye.
5. **Responsive behaviour.** Every `sm:`/`md:`/`lg:`/`xl:` variant of the original markup must still change the layout at its breakpoint. The probe prints every label/input pair whose layout changes between 1280, 900 and 600px. A pair that never changes although the original had a breakpoint class is a lost variant (for example an input that is always full width, so its label always sits above it). Compare against the original classes, not against the screenshot alone.
6. **No overflow, no errors.** Probe: `HORIZONTAL OVERFLOW` at 600px, console and page errors, HTTP 4xx/5xx, `BROKEN IMAGE`.
7. **Overlays** (datepicker, select, multiselect, popover, menu, dialog, drawer, toast, tooltip, confirm dialog): open each with `--click`, in both `appendTo="body"` and container mode. Opaque background, visible border, readable text, above the page content, closes on an outside click. These are approximations on the test page, so they stay on the Shell checklist.
8. **Icons.** Every `pi pi-*` glyph renders at the right size and inherits the colour of its text.
9. **Buttons and inputs.** Primary colour from the theme, severity colours, disabled and focus states, input height and border.
10. **Spacing and grids.** Gutters between columns and cards equal the original (no doubled gap, no collapsed gap); fixed widths still apply on wide screens.
11. **Fonts and text sizes** match the theme font (visible only with `THEME = 'onecx'`).
12. **Other states.** Empty list, loading state, error state, and popups opened from tables (sort, filter, column picker) when the migrated pages have them.

Record, per page: URL, widths probed, probe result, screenshot path, and which of items 1 to 12 were not applicable.

## 3. What to tell the user (always include all four)

- **URL to open:** `http://localhost:<port>/test`, plus one URL per page you checked, such as
  `http://localhost:<port>/test/primeng/datepicker`. It works only while `T serve` is running. Opening the
  `test.html` file directly from disk does not work, because the page loads the app from the local server.
- **Test page file:** `~/.cache/onecx-test/<appId>/test.html` (the real path `init` printed).
- **Screenshot paths** printed by `check`, and what each shows.
- **Runner release:** the tag from `$WORK/runner-release.txt`, and `checksum OK`.

State plainly that this is a test page, not the real Shell. It publishes a theme and user, but does not
prove body-appended overlays, routing or federation (see the limits above). List the overlay pages
as still needing the real Shell. Do not write PASSED for the Shell.

If you stop the server, say so and give the one command to start it again: `T serve`.
