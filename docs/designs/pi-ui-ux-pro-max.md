# pi-ui-ux-pro-max

- **Author:** [@giljae](https://github.com/giljae)
- **Status:** Approved
- **Date:** 2026-12-04
- **Tracking:** Downstream port of
  [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

## Problem statement

Pi has motion/UI craft in `@giljae/pi-design-skills` but no packaged equivalent
to UI/UX Pro Max — searchable palettes, typography, UX guidelines, stack rows,
and design-system generation backed by local CSV data and a stdlib Python CLI.

## Scope

### Goals

- Mirror `.claude/skills/ui-ux-pro-max/**` at a pinned commit into
  `skills/ui-ux-pro-max/**`.
- Package `@giljae/pi-ui-ux-pro-max` on the shared vendoring core.
- One transform, `pi-host-note`, for Pi invocation, `AGENTS.md`, and read-only
  `search.py` paths.
- Optional `/ui-ux` prompt template.

### Non-goals

- Vendoring sibling upstream skills (`brand`, `ui-styling`, etc.) in v1.
- Bundling Python or patching upstream search behavior beyond the host note.

## Transform

After frontmatter in `skills/ui-ux-pro-max/SKILL.md`, insert a blockquote that
documents `/skill:ui-ux-pro-max`, `/ui-ux`, `AGENTS.md`, and absolute-path
`scripts/search.py` usage. Throw if the marker is already present.

## Layout

```text
scripts/vendors/pi-ui-ux-pro-max.ts
packages/pi-ui-ux-pro-max/
  package.json
  prompts/ui-ux.md
  UPSTREAM.json   # generated
  skills/         # generated
```