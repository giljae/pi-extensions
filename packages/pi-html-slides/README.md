# @giljae/pi-html-slides

Beautiful, **single-file HTML presentations** for the [Pi coding agent](https://pi.dev).
Pick one of **34 hand-built design templates**, generate a deck from your topic or
brief, and present it from the file — no server, no build step, and it **works
offline**.

The templates are vendored (MIT) from
[`zarazhangrui/beautiful-html-templates`](https://github.com/zarazhangrui/beautiful-html-templates).
The presentation runtime, the picker, the gallery, and the skill are original.

## Install

```bash
pi install npm:@giljae/pi-html-slides
```

From a checkout of this monorepo:

```bash
pi -e ./packages/pi-html-slides
```

Start a new Pi session (or `/reload`). The skill loads on demand.

## Use

```
/slides a 20-minute talk for engineers on why our cache layer keeps falling over
```

or force the skill:

```
/skill:html-slides
```

The skill asks a few questions up front, recommends **three** templates by tone,
builds a real cover preview of each for you to compare, then generates the deck,
makes it offline, checks that nothing overflows, and opens it.

## What you get

- **34 templates** — from quiet editorial to neo-brutalist to a Swiss grid — each
  with a demo deck, machine-readable metadata, and a full design spec.
- **`gallery.html`** — every template's cover on one page, so you can browse the
  looks at a glance.
- **A live-presentation runtime** (`pi-slides`) — keyboard and clicker navigation,
  click-builds, a speaker-notes overlay, a laser pointer, an overview grid,
  blackout, a progress bar, deep links, and one-slide-per-page print to PDF.
- **Offline by design** — Latin fonts are inlined and a pinned Chart.js ships
  inside the file, so a deck presents with no network.

## Present

Open the generated file in a browser and press `F` for fullscreen.

| Key | Action |
| --- | --- |
| `→` / `Space` | next (reveals builds first) |
| `←` | back |
| `Esc` | overview grid |
| `N` | speaker notes (only if you asked for them) |
| `F` | fullscreen |
| `L` | laser pointer |
| `B` | blackout |
| `Ctrl/⌘ + P` | print → one slide per page (PDF) |

## Templates

The 34 templates come from `beautiful-html-templates` and are vendored unchanged.
Browse `gallery.html` in this package's skill directory, or run:

```bash
node skills/html-slides/scripts/pick.mjs "founder pitch bold editorial" --limit 3
```

## Attribution

MIT. The 34 design templates are MIT, Copyright their upstream authors, vendored
from [`zarazhangrui/beautiful-html-templates`](https://github.com/zarazhangrui/beautiful-html-templates);
the pinned Chart.js is MIT, Copyright 2014–2024 Chart.js Contributors. See
`NOTICE`. **Not affiliated with the template author.**
