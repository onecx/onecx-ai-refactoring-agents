# OneCX Angular Migration Agent

AI-assisted Angular version migration for OneCX applications.

> [!IMPORTANT]
> This is an expert tool given to developers to provide extended support with the migration process. It is NOT a fully autonomous agent and requires developer oversight, especially for validation and decision-making.
>
> - The expected migration work done by the agent is around 75% for generated apps and 50% for non-generated apps.
> - This tool can perform tasks such as code changes with the help of official documentation.
> - The developer is expected to fix any style or css issues that may occur after the migration is complete, which is expected even if the developer doesn't use this tool.

## Quick Start

#### 1. Copy to your repo

```bash
cp -r .github/* /path/to/your/repo/.github/
```

Note: Restart or Reload Vscode current window to make sure agents are loaded

**Claude Code instead of GitHub Copilot:** copy `.claude/` and `.mcp.json` to your repo root (`cp -r .claude .mcp.json /path/to/your/repo/`) and use the same `/migrate-NN` commands. The workflow and rules are identical; only names/config differ (`.claude/agents`, `.claude/commands`, `mcp__<server>__*` tool names, no auto-injected instruction files, no handoff buttons).

**Permissions for the final browser check:** the check downloads and runs the latest `run-test-instance` release, so its commands must be allowed. Claude Code: `.claude/settings.json` ships the allow rules (accept the workspace trust dialog once). GitHub Copilot: merge `.github/templates/vscode-settings.example.json` (`chat.tools.terminal.autoApprove`) into your **User settings** (Copilot sessions do not read workspace rules). The agents never skip the check and never fall back to an older cached runner; a denied command stops the run until you approve it.

#### 2. Customize (optional but recommended)

Edit these files for your project if required:

- `.github/instructions/migration-custom-user.instructions.md` — your project patterns and the anti-patterns list (mistakes from past migrations)
- `.github/instructions/migration-18-19.instructions.md` — version-specific URLs/data (one file per migration path)
- `.github/templates/mcp.example.json` — copy to your MCP config (e.g. `.vscode/mcp.json`) to enable the MCP servers the agents use (Claude Code: `.mcp.json` is already provided)

#### 3. Start migration

Start migration with the following commands in copilot chat (depending on your version)

```
/migrate-19
/migrate-20
/migrate-21
/migrate-22
```

Each prompt records the Angular source/target version, the `ui-library` (name, source, target version), the utility-CSS source/target and the active data file at the start of `MIGRATION_PROGRESS.md`. Agents use the placeholders `{{x}}`/`{{y}}` (Angular) and `{{ui-library}}`, `{{ui-library-source}}`, `{{ui-x}}`, `{{ui-y}}` (UI library, e.g. PrimeNG or Optimus UI) so they are not tied to one library.

| Command       | Angular | `ui-library`                       | Active data file                  |
| ------------- | ------- | ---------------------------------- | --------------------------------- |
| `/migrate-19` | 18 → 19 | PrimeNG 17/18 → 19                 | `migration-18-19.instructions.md` |
| `/migrate-20` | 19 → 20 | PrimeNG 19 → 20                    | `migration-19-20.instructions.md` |
| `/migrate-21` | 20 → 21 | PrimeNG 20 → 21                    | `migration-20-21.instructions.md` |
| `/migrate-22` | 21 → 22 | PrimeNG 21 → Optimus UI 2 (via v1) | `migration-21-22.instructions.md` |

#### 4. Execute tasks

```
@migration-orchestrator "Continue execution"
```

or
Select one of the handoff button provided
Repeat until Phase A is complete. Then approve Phase B upgrade, then continue through Phase C.

---

## Architecture

This workspace runs an AI-assisted Angular version migration for OneCX applications.

- **MIGRATION_PROGRESS.md** is the single source of truth for all task state (including a real-clock time log from `date -Iseconds`)
- All migration tasks are derived from official documentation — never invented
- Orchestrator chains executor spawns (one task each) with smart stop conditions
- Validation order is always: build → lint → test (every task, every phase)
- Final verification adds the package/script/output audit, the dead-class check and a mandatory browser check
- When documentation is unclear or contradictory, stop and ask the user
- Use `@migration-orchestrator` to start, continue, skip, or check status

```mermaid
flowchart TB
    Dev(["Developer"]) --> Orch

    subgraph Agents["Agent Layer"]
        direction LR
        Orch["Orchestrator<br/>routes work"]
        Planner["Planner<br/>creates the plan"]
        Executor["Executor<br/>applies changes"]
        Validator["Validator<br/>verifies quality"]
        Orch --> Planner
        Orch --> Executor
        Orch --> Validator
    end

    Agents <-->|"read / update"| File[("MIGRATION_PROGRESS.md<br/>shared state")]
    Agents -->|"follow"| Rules["Rules and data files<br/>migration-rules, progress-format,<br/>custom-user, migration-x-y"]
    Agents -->|"query"| Tools["MCP servers and docs<br/>OneCX, PrimeNG / Optimus UI,<br/>Angular CLI, Tailwind, NPM Sentinel"]
    Agents -->|"final check"| Runner["OneCX run-test-instance<br/>browser check"]
```

#### Key Features:

1. **Orchestrator Pattern**: Single user-facing agent coordinates all work
2. **Subagent Execution**: Specialized agents handle planning, execution, and validation
3. **Automatic Rule Injection**: Core rules apply to all agents without redundant setup (Copilot `applyTo`; Claude Code agents read them explicitly)
4. **Evidence-Driven**: All decisions backed by official documentation and task logs
5. **Library-Agnostic**: `{{ui-library}}` placeholders and one data file per migration path
6. **Dual Host**: the same workflow ships for GitHub Copilot (`.github/`) and Claude Code (`.claude/`)
7. **Audited Completion**: package/script/output audit, dead-class check and browser check decide `Complete` vs `PARTIAL`

#### Repository structure:

```
updates/
├── README.md                                          — this file
├── .mcp.json                                          — MCP servers for Claude Code (workspace root)
├── .github/                                           — GitHub Copilot
│   ├── agents/
│   │   ├── migration-orchestrator.agent.md            — coordinator (user-facing, handoff buttons)
│   │   ├── migration-planner.agent.md                 — discovery & planning (subagent)
│   │   ├── migration-executor.agent.md                — task execution (subagent)
│   │   └── migration-validator.agent.md               — independent verification (subagent)
│   ├── instructions/
│   │   ├── migration-rules.instructions.md            — core rules (auto-injected into ALL agents)
│   │   ├── migration-progress-format.instructions.md  — evidence format (auto-injected on progress file)
│   │   ├── migration-custom-user.instructions.md      — YOUR project rules + anti-patterns (auto-injected)
│   │   ├── migration-browser-check.instructions.md    — final browser check with the OneCX test page
│   │   ├── migration-18-19.instructions.md            — version-specific data & instruction
│   │   ├── migration-19-20.instructions.md            — version-specific data & instruction
│   │   ├── migration-20-21.instructions.md            — version-specific data & instruction
│   │   └── migration-21-22.instructions.md            — version-specific data & instruction
│   ├── prompts/
│   │   ├── migrate-19.prompt.md                       — /migrate-19 quick-start command
│   │   ├── migrate-20.prompt.md                       — /migrate-20 quick-start command
│   │   ├── migrate-21.prompt.md                       — /migrate-21 quick-start command
│   │   └── migrate-22.prompt.md                       — /migrate-22 quick-start command
│   └── templates/
│       ├── MIGRATION_PROGRESS.template.md             — progress file template
│       ├── mcp.example.json                           — example MCP server config
│       ├── vscode-settings.example.json               — terminal auto-approve rules for the browser check (User settings)
│       ├── tasks.json                                 — VS Code tasks for build/lint/test
│       ├── dead-class-check.cjs                       — finds utility classes the built CSS does not define, conflicts, lost breakpoints
│       └── browser-probe.cjs                          — measures the test page at several widths (colours, borders, layout, errors)
└── .claude/                                           — Claude Code (same workflow, host-specific format)
    ├── agents/                                        — migration-orchestrator / planner / executor / validator (.md)
    ├── commands/                                      — migrate-19 … migrate-22 (.md)
    ├── instructions/                                  — same rule and data files as .github/instructions
    ├── templates/                                     — same templates as .github/templates (no vscode-settings example)
    ├── settings.json                                  — permission allow rules for the browser check
    └── settings.local.json                            — enabled MCP server names
```

Keep both trees aligned when you change a rule, a step or a gate. Only tool names, MCP syntax, command/prompt format, permissions and handoffs differ.

---

## How It Works

#### Agent Roles

| Agent            | Role                                                                         | Visible to User? | Tools                            |
| ---------------- | ---------------------------------------------------------------------------- | ---------------- | -------------------------------- |
| **Orchestrator** | Route commands, manage state, enforce phase gates, final report              | Yes              | read, search, edit, agent, web   |
| **Planner**      | Baseline, discover docs, create MIGRATION_PROGRESS.md (runs ONCE)            | No (subagent)    | read, search, web, execute       |
| **Executor**     | Execute ONE task per invocation with full evidence                           | No (subagent)    | read, search, edit, execute, web |
| **Validator**    | Verify tasks, phase gates and final state (audit, dead-class, browser check) | No (subagent)    | read, search, execute            |

#### MCP Servers

Configured in `.github/templates/mcp.example.json` (Copilot) or `.mcp.json` (Claude Code). The active data file declares which ones apply to a migration path.

| Server           | Purpose                                                               |
| ---------------- | --------------------------------------------------------------------- |
| `onecx-docs-mcp` | OneCX migration index and guides                                      |
| `primeng`        | PrimeNG docs and `migrate_vX_to_vY` tools (OLD side)                  |
| `angular-cli`    | Angular docs, best practices, build/test validation                   |
| `tailwind`       | Tailwind docs (PrimeFlex → Tailwind)                                  |
| `ngm-dev-blocks` | Angular Material blocks (only if the workspace uses Angular Material) |
| `npm-sentinel`   | NPM package metadata                                                  |

Optimus UI has no MCP: its docs are fetched from the URLs in the data file.

#### Workflow

```
User: /migrate-19, /migrate-20, /migrate-21, /migrate-22
  │
  ├─ Orchestrator checks branch, routes to Planner
  │   └─ Planner: baseline (install/build/lint/test), audits, discovers docs, creates task tree
  │
  ├─ User reviews and approves the plan
  │
  ├─ User: "Continue execution"
  │   └─ Orchestrator routes to Executor (ONE task, repeats until a stop condition)
  │       └─ Executor: fetch docs → grep repo → execute → sweep → build/lint/test → update progress
  │
  ├─ User: "Validate"
  │   └─ Orchestrator routes to Validator (independent check)
  │
  ├─ User: "Skip~3"
  │   └─ Orchestrator: marks 3 tasks [-], jumps to next
  │
  └─ Phase gates enforced by Orchestrator at 1→A, A→B and B→C transitions
```

**Stop conditions** (the orchestrator returns to you): an error was fixed, a task changed 5 or more files, a question or escalation, a phase boundary, or a must-have task was marked `[-]`. Otherwise it continues with the next task.

#### Handoffs

After each action, the Orchestrator shows clickable buttons (GitHub Copilot only; Claude Code uses typed commands):

- **Continue Execution** — execute next task
- **Skip Tasks** — mark tasks not applicable
- **Show Status** — current progress summary
- **Validate** — independent verification

| Command                | What It Does                                      |
| ---------------------- | ------------------------------------------------- |
| `"Start Phase 1"`      | Run the planner to create MIGRATION_PROGRESS.md   |
| `"Continue execution"` | Execute next task (Phase A, B, or C)              |
| `"Skip~N"`             | Mark next N tasks not applicable, jump to N+1     |
| `"Status"`             | Show current progress from MIGRATION_PROGRESS.md  |
| `"Validate"`           | Run independent verification (task or phase gate) |
| `"Help"`               | Show available commands                           |

---

#### Phases

| Phase       | What Happens                                                                     | Validation                                                           |
| ----------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **Phase 1** | Audit repo, discover docs, create task tree; developer approves the plan         | Baseline npm install/build/lint/test must all pass                   |
| **Phase A** | Pre-upgrade code changes (imports, templates, configs)                           | npm build/lint/test after each task                                  |
| **Phase B** | Core package upgrades (Angular, Nx, `ui-library`)                                | Requires explicit developer approval gate                            |
| **Phase C** | Post-upgrade cleanup, `ui-library` migration, error recovery, final verification | Build/lint/test after each task; audits and browser check at the end |

Every phase boundary asks you to review and commit. Phase 1 → A needs plan approval, A → B needs approval to start the core upgrade, B → C needs confirmation after a stable build.

```mermaid
flowchart TD
    Start(["Developer runs\n/migrate-{version}"])
    Done(["Migration Complete"])
    Partial(["PARTIAL<br/>reason reported"])

    subgraph P1["Phase 1 — Planning"]
        direction TB
        P1a["Check branch and dependencies"]
        P1b["Run build, lint and tests"]
        P1c["Detect current versions"]
        P1d["Fetch migration docs & Create MIGRATION_PROGRESS.md"]
        P1e["Write task list"]
        P1a --> P1b --> P1c --> P1d --> P1e
    end

    subgraph PA["Phase A — Pre-Upgrade"]
        PAa["Apply required code changes"]
        PAb["Validate against current Angular"]
        PAa --> PAb
    end

    subgraph PB["Phase B — Core Upgrade"]
        PBa["Run core ng & angular update"]
        PBb["Fix & Map transitional errors"]
        PBa --> PBb
    end

    subgraph PC["Phase C — Post-Upgrade"]
        PCa["Apply post-upgrade changes"]
        PCb["ui-library migration"]
        PCc["Cleanup, Final Verification"]
        PCd["Error recovery"]
        PCa --> PCb --> PCc --> PCd
    end

    subgraph FV["Final Validation"]
        FVa["Build, lint, test"]
        FVb["Package, script and output audit<br/>dead-class check"]
        FVc["Browser check<br/>OneCX test page"]
        FVa --> FVb --> FVc
    end

    Start --> P1
    P1 -->|"baseline gate + plan approval"| PA
    PA -->|"developer approves"| PB
    PB -->|"developer confirmed"| PC
    PC --> FV
    FV -->|"all passed"| Done
    FV -->|"browser check BLOCKED or audit open"| Partial
```

#### Final verification and status

`Status: Complete` is written only when the validator reports MIGRATION COMPLETE: build, lint, test, the package/script/output audit, the dead-class check (when a utility-CSS library was removed) and the browser check all passed. A BLOCKED browser check, a missing audit or a non-empty dead-class result gives `Status: PARTIAL (<reason>)`. The final report includes the test-page URLs, the test page file, screenshot paths and the runner release tag. The browser check runs on the OneCX `run-test-instance` test page, which imitates (but is not) the real Shell, so overlays still need a check in the real Shell.

---
