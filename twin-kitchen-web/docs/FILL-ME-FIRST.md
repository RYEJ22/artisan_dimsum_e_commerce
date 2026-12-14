# Fill Me First

Fill the forms in this order. Each step says what it unlocks.

## Markers

| Marker | Meaning | Who fills it |
|---|---|---|
| `{{KEY}}` | Project fact set once in `toolkit.config` | `setup.sh --config` |
| `[Bracketed text]` | A blank to fill by hand | You |
| `[TBD]` | A figure or source you do not have yet. Never guess it | You, later |

Check what is left at any time: `bash scripts/check-placeholders.sh` (add `--list` to see each line).

## Steps

1. **`toolkit.config`** (before install). Copy `toolkit.config.example`, fill the single-line facts, run `bash setup.sh --config toolkit.config /path/to/project`.
2. **`docs/ai/CORE_CONTEXT.md`**. Purpose, stack, folders, data access, constraints. This file is loaded in every AI session, so keep it short.
3. **`PRODUCT.md`** and **`DESIGN.md`**. Users, voice, and tokens. SOPs read these before any UI or copy work.
4. **`docs/ROADMAP.md`**. Copy the module block for each module. Every module needs a Definition of Done that someone can test.
5. **`docs/business/`** (only for a proposal, pitch, or investor material). `BLUEPRINT.md`, `PRD.md`, `PRODUCT_ROADMAP.md`. Delete the folder and Track B in the roadmap if you do not need them.
6. **Check and generate.** `bash scripts/check-placeholders.sh`, then `bash scripts/sync-ai-rules.sh`. Commit `docs/` and the generated files.

## What You Can Delete

- `docs/business/` and Track B in `docs/ROADMAP.md` if you have no business documents.
- SOP-21 and SOP-22 in `docs/ai/WORKFLOW_SKILLS.md` and the finance skills in `.claude/skills/` if you delete the business folder.
- Sections of `CODING_STANDARDS.md` and `PATTERNS.md` that do not match your stack (they assume Next.js, Supabase, and Tailwind).
