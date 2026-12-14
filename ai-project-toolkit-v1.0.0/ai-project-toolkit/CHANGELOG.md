# Changelog

## 1.0.0

First open source release, derived from a private project toolkit (v5.1).

- Fill-in workflow: `toolkit.config`, `{{KEY}}` and `[Bracketed]` markers, `scripts/check-placeholders.sh`, and `docs/FILL-ME-FIRST.md`.
- Form templates: `CORE_CONTEXT`, `ROADMAP`, `PRODUCT`, `DESIGN`, and `docs/business/` (blueprint, PRD, product roadmap).
- Rules: standards, 22 SOPs (including SOP-20 modern web guidance, SOP-21 financial model, SOP-22 market sizing), Skill Loading Rules, reference patterns.
- Bundled skills (unchanged, with licenses): `modern-web-guidance`, `humanizer`, `security-audit`, `unit-economics`, `3-statement-model`, `audit-xls`, `competitive-analysis`, `sector-overview`.
- `sync-ai-rules.sh` generates rule files for Claude Code, Codex, Gemini CLI, Copilot, Cursor, and Windsurf, and mirrors skills to `.agents/skills`.
- Optional extras: hero slider (`--with-hero`) and the offline guide pack (`--with-offline-guides`).
