---
name: migrate-20
description: Start or continue an OneCX Angular migration
agent: migration-orchestrator
tools: ['agent', 'read', 'search', 'execute', 'web', 'edit', 'vscode', 'todo', 'browser', 'onecx-docs-mcp/*', 'primeng/*', 'angular-cli/*', 'tailwind/*', 'ngm-dev-blocks/*', 'npm-sentinel/*', 'search/changes', 'search/codebase', 'search/fileSearch', 'search/usages', 'search/listDirectory' , 'search/searchResults', 'search/textSearch']
---

## Migration Path

- **Source Angular version**: 19
- **Target Angular version**: 20
- **Migration identifier**: angular-19-to-20

## UI Library

- **ui-library**: PrimeNG
- **ui-library source**: PrimeNG 19
- **ui-library target**: PrimeNG 20

## Version-Specific Data File

- **Active data file**: `migration-19-20.instructions.md`

Record **Migration Path**, **UI Library** and **Active data file** above at the top of MIGRATION_PROGRESS.md before any other work. They resolve the placeholders `{{x}}`, `{{y}}`, `{{ui-library}}`, `{{ui-library-source}}`, `{{ui-x}}`, `{{ui-y}}` used by all agents.

Check if MIGRATION_PROGRESS.md exists in the workspace root.

- If it does NOT exist: run "Start Phase 1" to initialize the migration plan.
- If it exists: read it, show current status (phase, completed/pending task counts), and ask what to do next.

Available commands: "Continue execution", "Skip~N", "Status", "Validate", "Help"
