# Third-Party Licenses

The skills in `.claude/skills/` come from open source projects and are copied unchanged. Each skill folder keeps its own `LICENSE` file with the full text. If you redistribute this toolkit, keep those files.

| Skill | Source | License |
|---|---|---|
| `modern-web-guidance` | https://github.com/GoogleChrome/modern-web-guidance (version 1.0.1; skill version `2026_11_10-47b4c80e`) | Apache-2.0 |
| `humanizer` | https://github.com/blader/humanizer (version 4.0.0) | MIT |
| `security-audit` | https://github.com/cloudflare/security-audit-skill | MIT |
| `unit-economics` | https://github.com/anthropics/financial-services (private-equity plugin, version 0.1.2) | Apache-2.0 |
| `3-statement-model`, `audit-xls`, `competitive-analysis` | https://github.com/anthropics/financial-services (financial-analysis plugin) | Apache-2.0 |
| `sector-overview` | https://github.com/anthropics/financial-services (equity-research plugin) | Apache-2.0 |

Notes:

- `modern-web-guidance`: only the skill is bundled. Its `guides/` folder is in `offline/` and is installed only with `--with-offline-guides`. The `chrome-extensions` skill from the same repository is not included.
- `humanizer`: bundled `SKILL.md`, `LICENSE`, and `agents/openai.yaml`.
- Finance skills: the source repository states that the content is not investment, legal, tax, or accounting advice, and that output is a draft for review by a qualified professional.
- Upstream projects own their names and trademarks. This toolkit is not affiliated with or endorsed by them.
- Optional tools named in SOPs (for example Impeccable, UI/UX Pro Max, Playwright, Lighthouse) are not bundled. Install them from their own repositories and check their licenses.
