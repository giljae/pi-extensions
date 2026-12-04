---
description: UI/UX design intelligence — design systems, UX rules, and stack guidance
argument-hint: "<task or product description>"
---
Use the `ui-ux-pro-max` skill for: ${@:-this UI/UX task}

Follow the skill's query contract: pick `--design-system` for new visual direction,
`--domain` for a focused concern, or `--stack` when implementation guidance matters.
Run `scripts/search.py` from the skill's absolute install path before recommending
colors, type, motion, or layout. Read existing `design-system/**/MASTER.md` in the
project before using `--persist --force`.