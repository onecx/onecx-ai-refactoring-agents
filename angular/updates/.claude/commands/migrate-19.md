---
description: Start or continue an OneCX Angular migration
argument-hint: "Continue execution" | "Skip~N" | "Status" | "Validate" | "Help"
model: sonnet
disable-model-invocation: true
allowed-tools: Agent(migration-orchestrator) Read Grep Glob
---

## Migration Path

- **Source Angular version**: 18
- **Target Angular version**: 19
- **Migration identifier**: angular-18-to-19

## UI Library

- **ui-library**: PrimeNG
- **ui-library source**: PrimeNG (version detected by the planner from package.json — 17 or 18 expected)
- **ui-library target**: PrimeNG 19

## Version-Specific Data File

- **Active data file**: `migration-18-19.instructions.md`

Record **Migration Path**, **UI Library** and **Active data file** above at the top of MIGRATION_PROGRESS.md before any other work. They resolve the placeholders `{{x}}`, `{{y}}`, `{{ui-library}}`, `{{ui-library-source}}`, `{{ui-x}}`, `{{ui-y}}` used by all agents.

Check if MIGRATION_PROGRESS.md exists in the workspace root.

- If it does NOT exist: run "Start Phase 1" to initialize the migration plan.
- If it exists: read it, show current status (phase, completed/pending task counts), and ask what to do next.

Available commands: "Continue execution", "Skip~N", "Status", "Validate", "Help"

If `$ARGUMENTS` is given, pass it to the orchestrator as the command.

Route via the Agent tool with `subagent_type: migration-orchestrator`, passing the Migration Path, UI Library and Active data file values above and the full MIGRATION_PROGRESS.md content (if it exists).
