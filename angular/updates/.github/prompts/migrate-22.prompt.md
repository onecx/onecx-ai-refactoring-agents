---
name: migrate-22
description: Start or continue an OneCX Angular migration
agent: migration-orchestrator
tools:
  [
    "agent",
    "read",
    "search",
    "execute",
    "web",
    "edit",
    "vscode",
    "todo",
    "browser",
    "onecx-docs-mcp/*",
    "primeng/*",
    "angular-cli/*",
    "tailwind/*",
    "ngm-dev-blocks/*",
    "npm-sentinel/*",
    "search/changes",
    "search/codebase",
    "search/fileSearch",
    "search/usages",
    "search/listDirectory",
    "search/searchResults",
    "search/textSearch",
  ]
---

## Migration Path

- **Source Angular version**: 21
- **Target Angular version**: 22
- **Migration identifier**: angular-21-to-22

## UI Library

- **ui-library**: Optimus UI
- **ui-library source**: PrimeNG 21 unless `@openng/optimus-ui` is declared in the app's package.json, in which case the developer already migrated to Optimus UI 1 (ignore `primeng` in package.json: OneCX v8 keeps it installed until v9)
- **ui-library target**: Optimus UI 2
- **How to get there**: follow `Source Detection` and the `Optimus UI-Specific Migration Notes` in the active data file; task order and phases come from the OneCX migration index page

## Utility CSS

- **Source**: PrimeFlex unless `tailwindcss` is declared in the app's package.json, in which case the developer already migrated to Tailwind (ignore `primeflex` in package.json: OneCX v8 keeps it installed until v9)
- **Target**: Tailwind CSS v4, wired per `Source Detection` in the active data file

## Version-Specific Data File

- **Active data file**: `migration-21-22.instructions.md`

Record **Migration Path**, **UI Library** and **Active data file** above at the top of MIGRATION_PROGRESS.md before any other work. They resolve the placeholders `{{x}}`, `{{y}}`, `{{ui-library}}`, `{{ui-library-source}}`, `{{ui-x}}`, `{{ui-y}}` used by all agents.

Check if MIGRATION_PROGRESS.md exists in the workspace root.

- If it does NOT exist: run "Start Phase 1" to initialize the migration plan.
- If it exists: read it, show current status (phase, completed/pending task counts), and ask what to do next.

Available commands: "Continue execution", "Skip~N", "Status", "Validate", "Help"
