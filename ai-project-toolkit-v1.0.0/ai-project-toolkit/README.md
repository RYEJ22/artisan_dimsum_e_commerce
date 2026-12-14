# AI Project Toolkit

One set of rules, procedures, and reference code for AI coding assistants (Claude Code, Codex, Antigravity, Gemini CLI, Cursor, Windsurf, GitHub Copilot, and web chat). You fill in a few forms once. A script turns them into each tool's format.

## Quick start

```bash
# 1. Fill the single-line facts (name, language, colors, domain)
cp toolkit.config.example toolkit.config      # edit it

# 2. Install into your project
bash setup.sh --config toolkit.config /path/to/your-project

# 3. In your project: fill the remaining forms, check, generate
cd /path/to/your-project
#    open docs/FILL-ME-FIRST.md and follow the steps
bash scripts/check-placeholders.sh --list
bash scripts/sync-ai-rules.sh
```

## What you fill in

| Form | Purpose |
|---|---|
| `toolkit.config` | Project facts set once. Fills `{{KEY}}` markers everywhere |
| `docs/ai/CORE_CONTEXT.md` | Project purpose, stack, folders, data access, constraints (loaded in every AI session) |
| `PRODUCT.md`, `DESIGN.md` | Users, voice, and design tokens |
| `docs/ROADMAP.md` | Modules, schedule, and Definition of Done (single source for module status) |
| `docs/business/` | Blueprint, PRD, product roadmap for proposals and pitches (optional) |

Markers: `{{KEY}}` comes from `toolkit.config`. `[Bracketed text]` is a blank you fill by hand. `[TBD]` marks a figure you do not have yet; never guess it.

## What stays fixed (managed)

| File | Purpose |
|---|---|
| `docs/ai/CODING_STANDARDS.md` | Standards for code, state, database and RLS, security, UI, accessibility, motion, performance, testing |
| `docs/ai/WORKFLOW_SKILLS.md` | 22 SOPs with Trigger, Steps, and Output Checklist, plus Skill Loading Rules and Tool Adapters |
| `docs/ai/PATTERNS.md` | Reference code, loaded on demand |
| `scripts/` | `sync-ai-rules.sh`, `check-placeholders.sh` |

`bash setup.sh --update /path/to/project` refreshes these (old copy kept as `.bak`). Your forms are never overwritten.

## Generated files

| Tool | File |
|---|---|
| Claude Code | `CLAUDE.md`, skills in `.claude/skills/` |
| Codex, Antigravity | `AGENTS.md`, skills mirrored to `.agents/skills/` |
| Gemini CLI | `GEMINI.md` |
| GitHub Copilot | `.github/copilot-instructions.md` |
| Windsurf | `.windsurfrules` (compact) |
| Cursor | `.cursor/rules/ai-core.mdc`, `ai-workflows.mdc`, `ai-patterns.mdc` |
| Web chat | Upload every file in `docs/ai/` as knowledge |

Existing files that were not generated are never overwritten (`--force` overwrites and keeps `.bak`). Codex and Antigravity list only each skill's name and description at start, so bundled skills cost little until used.

## Bundled skills

Copied unchanged with their licenses (see `THIRD-PARTY-LICENSES.md`).

| Skill | Used by | License |
|---|---|---|
| `modern-web-guidance` | SOP-20 and UI SOPs | Apache-2.0 |
| `humanizer` | SOP-13 | MIT |
| `security-audit` | SOP-10 | MIT |
| `unit-economics`, `3-statement-model`, `audit-xls` | SOP-21 | Apache-2.0 |
| `sector-overview`, `competitive-analysis` | SOP-22 | Apache-2.0 |

Install options: `--no-skills` skips them, `--with-offline-guides` adds the `modern-web-guidance` guide pack for offline use, `--with-hero` adds the optional hero slider from `extras/`.

## Assumptions

- Default stack: Next.js App Router, TypeScript, Tailwind CSS, Supabase. Sections 3 to 9 of `CODING_STANDARDS.md` and parts of `PATTERNS.md` are specific to it. Edit or replace them for a different stack.
- `PATTERNS.md` sections 1 to 3 were verified with strict type-checking and browser tests. Sections 4 to 8 are templates; verify every API against your installed versions.
- `modern-web-guidance` runs through `npx` and needs network access. `security-audit` full mode needs Node and a sandbox without network.
- Tools change how they read rule and skill files. Check your tool's current documentation if something is not picked up.

## Before you publish your fork

- Replace `{{YEAR}}` and `{{LICENSE_HOLDER}}` in `LICENSE`.
- Keep `THIRD-PARTY-LICENSES.md` and every skill's `LICENSE` file.

## License

MIT for the toolkit's own files. Bundled skills keep their own licenses.
