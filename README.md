# OneCX Refactoring Agents

> AI-assisted refactoring and migration workspace for OneCX applications

## Overview

This repository contains the configuration for AI-powered agents designed to automate and streamline refactoring tasks across OneCX applications. The agents run in GitHub Copilot (Custom Agents in VS Code) or in Claude Code, and guide developers through complex migrations, version upgrades, and code modernization with minimal manual effort.

> [!IMPORTANT]
> These are expert tools for developers, not fully autonomous agents. They need developer oversight, especially for validation, ambiguous decisions and visual/theme checks.

## Repository Structure

```
onecx-ai-refactoring-agents/
├── LICENSE                    — Apache 2.0 licensing
├── README.md                  — This file
├── angular/                   — Angular agents
│   ├── README.md              — Overview of the Angular agents
│   └── updates/               — Angular version migration agents (18 → 22)
│       ├── .github/           — GitHub Copilot: agents, instructions, prompts, templates
│       ├── .claude/           — Claude Code: agents, commands, instructions, templates, permissions
│       ├── .mcp.json          — MCP servers for Claude Code
│       └── README.md          — Setup, usage and architecture
└── ui-migration/              — UI library migration agents (PrimeNG/PrimeFlex → Angular Material or Optimus UI + Tailwind)
    ├── .github/               — GitHub Copilot: agents, instructions, prompts, templates
    ├── .claude/               — Claude Code: agents, commands, instructions, templates, permissions
    ├── .mcp.json              — MCP servers for Claude Code
    └── README.md              — Setup, usage and architecture
```

## Folders

### [angular/updates/](angular/updates/)

Angular version migration agents for OneCX applications: `/migrate-19`, `/migrate-20`, `/migrate-21` and `/migrate-22` (Angular 18 → 22, including the PrimeNG → Optimus UI step for 21 → 22). Tracks state in `MIGRATION_PROGRESS.md`.

### [ui-migration/](ui-migration/)

UI library migration agents: PrimeNG and PrimeFlex to a developer-selected target (Angular Material or Optimus UI), with PrimeFlex → Tailwind conversion for either target. Started with `/migrate-primeng`. Tracks state in `UI_MIGRATION_PROGRESS.md`.

The two flows are independent. Each has its own progress file and never reads or writes the other's, so run the Angular update and the UI migration as separate runs.

## Shared design

Both flows use the same structure:

- An orchestrator (the only agent you talk to) routes work to a planner, an executor and a validator.
- The progress file is the single source of truth; each executor run handles one task and records its evidence.
- Documentation comes from MCP servers or official docs, never from memory; unclear docs stop the run and ask you.
- Final verification includes a browser check on the OneCX test page, and a run is only `Complete` when it passes, otherwise `PARTIAL`.
- Each flow ships the same workflow for GitHub Copilot (`.github/`) and Claude Code (`.claude/`).

## Getting started

1. Pick a flow and open its README: [angular/updates/README.md](angular/updates/README.md) or [ui-migration/README.md](ui-migration/README.md).
2. Copy the `.github/` folder (Copilot) or `.claude/` and `.mcp.json` (Claude Code) into your application repository.
3. Start the migration with the flow's command and follow the approval gates.

## License

Apache 2.0 — see [LICENSE](LICENSE) for details
