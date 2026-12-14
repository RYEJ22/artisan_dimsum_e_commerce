# Contributing

Thanks for improving the toolkit.

- **Edit sources, not outputs.** Rules live in `docs/ai/`. Generated files (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`, and so on) are never edited by hand.
- **Keep it generic.** No project names, private data, or locale-specific examples in `docs/ai/`, templates, or scripts. Use `{{KEY}}` for single-line facts and `[Bracketed text]` for blanks.
- **Keep scripts portable.** Bash 3.2 and later, macOS and Linux, no non-standard tools.
- **Test before you open a pull request.** Run `bash -n` on scripts, then install into an empty folder, run `scripts/check-placeholders.sh` and `scripts/sync-ai-rules.sh`, and confirm they finish without errors.
- **Skills.** Third-party skills are copied unchanged with their `LICENSE`. Do not edit them here; send changes upstream.
