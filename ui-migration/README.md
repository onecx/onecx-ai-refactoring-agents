# UI Migration Agents

AI-assisted migration of PrimeNG and PrimeFlex user interfaces in OneCX applications to a developer-selected target: Angular Material or Optimus UI. PrimeFlex-to-Tailwind conversion is included for either target.

> [!IMPORTANT]
> This is an expert tool given to developers to provide extended support with the migration process. It is NOT a fully autonomous agent and requires developer oversight, especially for validation, ambiguous component mappings and visual/theme checks.
>
> - The agent never chooses the target library for you.
> - It maps components and utilities from version-matched documentation and installed package evidence, not from memory.
> - The developer is expected to fix any remaining style or css issues after the migration, which is expected even if the developer doesn't use this tool.

This flow migrates the **UI library** only. Angular version upgrades belong to the sibling flow in [`../angular/updates/`](../angular/updates/README.md) and use `MIGRATION_PROGRESS.md`. This flow uses its own state file, `UI_MIGRATION_PROGRESS.md`, and never reads or writes the other one.

## Quick Start

#### 1. Copy to your repo

```bash
cp -r .github/* /path/to/your/repo/.github/
```

Note: Restart or Reload Vscode current window to make sure agents are loaded

**Claude Code instead of GitHub Copilot:** copy `.claude/` and `.mcp.json` to your repo root (`cp -r .claude .mcp.json /path/to/your/repo/`) and use the same `/migrate-primeng` command. The workflow and rules are identical; only names/config differ (`.claude/agents`, `.claude/commands`, `mcp__<server>__*` tool names, no handoff buttons).

**Permissions for the final browser check:** the check downloads and runs the latest `run-test-instance` release, so its commands must be allowed. Claude Code: `.claude/settings.json` ships the allow rules (accept the workspace trust dialog once). GitHub Copilot: merge `.github/templates/vscode-settings.example.json` (`chat.tools.terminal.autoApprove`) into your **User settings** (Copilot sessions do not read workspace rules). The agents never skip the check and never fall back to an older cached runner; a denied command stops the run until you approve it.

#### 2. Customize (optional but recommended)

Edit these files for your project if required:

- `.github/instructions/migration-custom-user.instructions.md` — your project patterns and the anti-patterns list (mistakes from past migrations)
- `.github/copilot-instructions.md` — sample project context (a OneCX showcase app); replace it with your own repo's conventions or delete it
- `.github/templates/mcp.example.json` — copy to your MCP config (e.g. `.vscode/mcp.json` or the workspace-root `.mcp.json`) to enable the MCP servers the agents use. For `ngm-dev-blocks` replace the placeholder path with your Angular workspace root (Claude Code: `.mcp.json` already targets `.`)

#### 3. Start migration

Start the migration with the following command in chat (Copilot prompt or Claude command):

```
/migrate-primeng [continue | start | status | validate | skip <N> | help]
```

Without an argument the command resolves the state file first: no `UI_MIGRATION_PROGRESS.md` means **Start** (gates and plan), an existing file means **Continue execution**.

On a fresh start the orchestrator asks which target to use. It never defaults:

| Target               | What changes                                                                                                                                 | Active data file                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| **Angular Material** | PrimeNG components are replaced by Material components; each replacement pair is derived from docs, ambiguous pairs are asked, never guessed | `ui-migration-prime-to-material.instructions.md` |
| **Optimus UI**       | Package and identifier rename per the versioned migration guide (`p-*` / `pi-*` selectors stay), plus a mandatory OneCX version-compat check | `ui-migration-prime-to-optimus.instructions.md`  |

The choice is recorded in the `Target:` field of `UI_MIGRATION_PROGRESS.md`. On resume the recorded value is used; a different target needs a fresh progress file. For both targets PrimeFlex utilities are converted to Tailwind (`ui-migration-primeflex-to-tailwind.instructions.md`). For Optimus the agents also read `ui-migration-onecx-version-compat.instructions.md` and detect the installed Angular, OneCX, Optimus, Tailwind and PrimeFlex versions before planning (Optimus v1 ↔ Angular 21 / OneCX v8, Optimus v2 ↔ Angular 22 / OneCX v9).

#### 4. Execute tasks

```
@ui-migration-orchestrator "Continue execution"
```

or `/migrate-primeng continue`
Repeat until Phase A is complete. Then approve Phase B (cleanup), which ends in the final validation.

---

## Architecture

This workspace runs an AI-assisted PrimeNG → target UI migration for OneCX applications.

- **UI_MIGRATION_PROGRESS.md** is the single source of truth for all task state (including a real-clock time log from `date -Iseconds`)
- The target is chosen by the developer, never inferred
- Mappings come from version-matched documentation, MCPs or installed `node_modules` evidence — never from memory
- Orchestrator chains executor spawns (one task each) with smart stop conditions
- Validation is **scoped** per task (changed file's spec + `npm run build`); the full suite runs only at the baseline, phase gates and final verification
- Final verification adds the dead-class check and a mandatory browser check
- When documentation is unclear or contradictory, stop and ask the user
- Use `@ui-migration-orchestrator` (or `/migrate-primeng <action>`) to start, continue, skip, or check status

```mermaid
flowchart TB
    Dev(["Developer"]) --> Orch

    subgraph Agents["Agent Layer"]
        direction LR
        Orch["Orchestrator<br/>target, gates, routing"]
        Planner["Planner<br/>inventory and plan"]
        Executor["Executor<br/>one task per run"]
        Validator["Validator<br/>independent checks"]
        Orch --> Planner
        Orch --> Executor
        Orch --> Validator
    end

    Agents <-->|"read / update"| File[("UI_MIGRATION_PROGRESS.md<br/>shared state")]
    Agents -->|"read explicitly"| Rules["Rules and data files<br/>ui-migration-rules, custom-user,<br/>target data file, primeflex-to-tailwind,<br/>onecx-version-compat (Optimus)"]
    Agents -->|"query"| Tools["MCP servers and docs<br/>PrimeNG, Angular CLI, Tailwind, OneCX,<br/>NPM Sentinel, ngm-dev-blocks (Material),<br/>Optimus UI docs (no MCP)"]
    Agents -->|"final check"| Runner["OneCX run-test-instance<br/>browser check"]
```

#### Key Features:

1. **Orchestrator Pattern**: Single user-facing agent coordinates all work
2. **Subagent Execution**: Specialized agents handle planning, execution, and validation
3. **Explicit Target Selection**: Angular Material or Optimus UI, asked once and recorded
4. **Evidence-Driven**: Every mapping carries its source (MCP, docs or `node_modules` trace) and 8 evidence fields per task
5. **Size-Parity Tailwind Conversion**: PrimeFlex values are measured from the installed CSS; arbitrary values are used where the Tailwind scale differs
6. **Doc-Source Fallback**: MCP/web fetch → installed `node_modules` (`.d.ts`, `package.json`, CSS) → HALT only if nothing verifies
7. **Dual Host**: the same workflow ships for GitHub Copilot (`.github/`) and Claude Code (`.claude/`)
8. **Audited Completion**: dead-class check and browser check decide `Complete` vs `PARTIAL`, plus an evidence-backed "Remove after Angular 22 / OneCX v9" cleanup handoff

#### Repository structure:

```
ui-migration/
├── README.md                                                    — this file
├── .mcp.json                                                    — MCP servers for Claude Code (workspace root)
├── .github/                                                     — GitHub Copilot
│   ├── copilot-instructions.md                                  — sample project context (replace with your own)
│   ├── agents/
│   │   ├── ui-migration-orchestrator.agent.md                   — coordinator (user-facing)
│   │   ├── ui-migration-planner.agent.md                        — gates, inventory & planning (subagent)
│   │   ├── ui-migration-executor.agent.md                       — task execution (subagent)
│   │   └── ui-migration-validator.agent.md                      — independent verification (subagent)
│   ├── instructions/
│   │   ├── ui-migration-rules.instructions.md                   — core rules (read by every agent)
│   │   ├── migration-custom-user.instructions.md                — YOUR project rules + anti-patterns
│   │   ├── ui-migration-prime-to-material.instructions.md       — Angular Material target data
│   │   ├── ui-migration-prime-to-optimus.instructions.md        — Optimus UI target data
│   │   ├── ui-migration-onecx-version-compat.instructions.md    — Optimus: profile detection, v8 steps, v9 cleanup handoff
│   │   ├── ui-migration-primeflex-to-tailwind.instructions.md   — shared PrimeFlex → Tailwind lookup and rules
│   │   └── ui-migration-browser-check.instructions.md           — final browser check with the OneCX test page
│   ├── prompts/
│   │   └── migrate-primeng.prompt.md                            — /migrate-primeng entry command
│   └── templates/
│       ├── UI_MIGRATION_PROGRESS.template.md                    — progress file template
│       ├── mcp.example.json                                     — example MCP server config
│       ├── vscode-settings.example.json                         — terminal auto-approve rules for the browser check (User settings)
│       ├── dead-class-check.cjs                                 — finds PrimeFlex leftovers, undefined classes, conflicts, lost breakpoints
│       └── browser-probe.cjs                                    — measures the test page at several widths (colours, borders, layout, errors)
└── .claude/                                                     — Claude Code (same workflow, host-specific format)
    ├── agents/                                                  — ui-migration-orchestrator / planner / executor / validator (.md)
    ├── commands/                                                — migrate-primeng (.md)
    ├── instructions/                                            — same rule and data files as .github/instructions
    ├── templates/                                               — same templates as .github/templates (no vscode-settings example)
    ├── settings.json                                            — permission allow rules for the browser check
    └── settings.local.json                                      — enabled MCP server names
```

The instruction files have no `applyTo` front matter: they are not auto-injected. Every agent reads the files it needs explicitly (rules, active data file, Tailwind file, and for Optimus the compatibility file). Keep both trees aligned when you change a rule, a step or a gate. Only tool names, MCP syntax, command/prompt format, permissions and `.github`-only files differ.

---

## How It Works

#### Agent Roles

| Agent            | Role                                                                                                   | Visible to User? | Tools                            |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ---------------- | -------------------------------- |
| **Orchestrator** | Select the explicit target, run gates, route commands, enforce approvals, final report                 | Yes              | read, search, edit, agent, web   |
| **Planner**      | Gates 1–3, version check, PrimeNG and PrimeFlex inventory, create UI_MIGRATION_PROGRESS.md (runs ONCE) | No (subagent)    | read, search, web, execute       |
| **Executor**     | Execute ONE component family or style surface per invocation with full evidence                        | No (subagent)    | read, search, edit, execute, web |
| **Validator**    | Verify tasks, phase gates and final state (dead-class check, browser check, v9 cleanup handoff)        | No (subagent)    | read, search, execute            |

#### MCP Servers

Configured in `.github/templates/mcp.example.json` (Copilot) or `.mcp.json` (Claude Code).

| Server           | Purpose                                                      | Targets  |
| ---------------- | ------------------------------------------------------------ | -------- |
| `primeng`        | PrimeNG docs for the OLD side (version must match installed) | Both     |
| `angular-cli`    | Angular docs, build/devserver validation                     | Both     |
| `tailwind`       | Tailwind docs and utility lookups (PrimeFlex → Tailwind)     | Both     |
| `onecx-docs-mcp` | OneCX documentation                                          | Both     |
| `npm-sentinel`   | NPM package metadata                                         | Both     |
| `ngm-dev-blocks` | Angular Material block generator                             | Material |

Optimus UI has no MCP: its docs are fetched from the URLs in the data file. If a primary source is unreachable, the agents trace and verify the installed `node_modules` packages; the Tailwind MCP degrades to `node_modules/primeflex/primeflex.css` and `node_modules/tailwindcss/`, recorded as unavailable instead of HALT.

#### Workflow

```
User: /migrate-primeng
  │
  ├─ Orchestrator confirms Target (asks if no progress file), runs Gates 1–3, routes to Planner
  │   └─ Planner: baseline (build/lint/test), version check, PrimeNG + PrimeFlex inventory, task tree
  │
  ├─ User reviews and approves the plan (inventory, mappings, ambiguous pairs)
  │
  ├─ User: "Continue execution"
  │   └─ Orchestrator routes to Executor (ONE task, repeats until a stop condition)
  │       └─ Executor: scope & pairing → grep repo → execute → sweep → build, scoped spec, lint (+ test page for UI) → update progress
  │
  ├─ User: "Validate"
  │   └─ Orchestrator routes to Validator (independent check)
  │
  ├─ User: "Skip 3"
  │   └─ Orchestrator: marks 3 tasks [-], jumps to next
  │
  └─ Approvals: Planning → A (plan), A → B (cleanup); final validation closes Phase B
```

**Stop conditions** (the orchestrator returns to you): an error was fixed, a task changed 5 or more files, an ambiguous target mapping or behavioural difference, a question or escalation, a user-visible UI task completed, a phase boundary, or a must-have task was marked `[-]`. Otherwise it continues with the next task.

| Command                | What It Does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `"Start"`              | Confirm target, run gates and create the plan (or resume)       |
| `"Continue execution"` | Execute next task (Phase A or B)                                |
| `"Skip N"`             | Mark next N tasks not applicable, jump to N+1                   |
| `"Status"`             | Show gates, phase and task counts from UI_MIGRATION_PROGRESS.md |
| `"Validate"`           | Run independent verification (task or phase gate)               |
| `"Help"`               | Show available commands                                         |

There are no handoff buttons in this flow; use the commands above.

---

#### Gates and Phases

| Stage        | What Happens                                                                                                       | Validation                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| **Gate 1**   | Baseline                                                                                                           | `npm run build`, `npm run lint`, `npm run test` must all pass (HALT otherwise)                                           |
| **Gate 2**   | Branch                                                                                                             | Not `main`, `master`, `dev`, `develop` (HALT otherwise)                                                                  |
| **Gate 3**   | Docs / MCP, target-aware                                                                                           | PrimeNG + Angular CLI (+ Tailwind) MCPs; Material MCPs or Optimus docs; else `node_modules` trace                        |
| **Planning** | Version check, PrimeNG and PrimeFlex inventory, task tree; developer approves the plan                             | Gates 1–3 recorded green                                                                                                 |
| **Phase A**  | One task per PrimeNG component family and per PrimeFlex → Tailwind surface (plus required compatibility tasks)     | Scoped: build, the changed file's spec via `ng test --include`, lint; browser check on the touched routes for visible UI |
| **Phase B**  | Cleanup and recovery: structural consolidation, leftover sweep, dead-class check, config sweep, final verification | Requires explicit approval; full suite, dead-class check and browser check at the end                                    |

Every approval boundary asks you to review and commit. Per-task validation never runs the whole suite (it is slow and can destabilize the machine); `npm run test` is not used per task because it can be a no-op.

```mermaid
flowchart TD
    Start(["Developer runs<br/>/migrate-primeng"])
    Target{"Target explicitly selected?"}
    Choose["Ask: Angular Material or Optimus UI"]
    Done(["Migration Complete"])
    Partial(["PARTIAL<br/>reason reported"])

    subgraph G["Gates (HALT on failure)"]
        direction TB
        G1["Gate 1: baseline build, lint, test"]
        G2["Gate 2: feature branch"]
        G3["Gate 3: docs / MCP evidence"]
        G1 --> G2 --> G3
    end

    subgraph PL["Planning"]
        direction TB
        PLa["Version reality check"]
        PLb["PrimeNG + PrimeFlex inventory"]
        PLc["Create UI_MIGRATION_PROGRESS.md"]
        PLa --> PLb --> PLc
    end

    subgraph PA["Phase A — Migrate"]
        PAa["Component families<br/>PrimeNG to target"]
        PAb["PrimeFlex to Tailwind surfaces<br/>measured value parity"]
        PAc["Build, scoped spec, lint per task<br/>test-page check for visible UI"]
        PAa --> PAb --> PAc
    end

    subgraph PB["Phase B — Cleanup"]
        PBa["Consolidation, leftover sweep, config sweep"]
        PBb["Dead-class check"]
        PBc["Error recovery"]
        PBa --> PBb --> PBc
    end

    subgraph FV["Final Validation"]
        FVa["Full build, lint, test"]
        FVb["Dead-class check<br/>target checklist"]
        FVc["Browser check<br/>OneCX test page"]
        FVd["Remove after Angular 22 / OneCX v9 handoff"]
        FVa --> FVb --> FVc --> FVd
    end

    Start --> Target
    Target -->|No| Choose --> Target
    Target -->|Yes| G
    G --> PL
    PL -->|"plan approved"| PA
    PA -->|"Phase A validated + developer approves"| PB
    PB --> FV
    FV -->|"all passed"| Done
    FV -->|"browser check BLOCKED or checks open"| Partial
```

#### Final verification and status

`Status: Completed` is written only when the validator reports MIGRATION COMPLETE: the full suite, dead-class check, target-specific Final Verification checklist and the browser check all passed. A BLOCKED browser check gives PARTIAL with the reason, never Completed. `Completed` and `Duration` are set in the progress file header from `date -Iseconds`. The final report includes the test-page URLs, the test page file, screenshot paths and the runner release tag. The browser check runs on the OneCX `run-test-instance` test page, which imitates (but is not) the real Shell, so overlays still need a check in the real Shell.

For Optimus on OneCX v8 the final report and progress file must contain a "Remove after Angular 22 / OneCX v9 upgrade" checklist with remove / replace / retain decisions and evidence for the theme adapter, Tailwind prefix and plugin/config, legacy PrimeFlex/PrimeNG/PrimeIcons packages and styles, scripts that rewrite built `styles.*.css`, Material/CDK residue (a developer decision, default RETAIN) and federation entries.

---
