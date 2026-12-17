---
name: html-slides
description: Create, restyle, or convert a presentation as a single self-contained HTML deck, then present it from that file. Use when the user asks for slides, a deck, a keynote, a talk, "HTML slides", or to turn a document/outline into a presentation. Picks from 34 bundled design templates, builds the deck on a bundled runtime, makes it work offline, and opens it. Not for prose documents, standalone diagrams, or web apps.
---

# html-slides

Turn a topic or brief into **one self-contained HTML file** the user opens and
presents from disk. No server, no build step, no npm install at use time. The
delivered file makes **no external requests**: fonts are inlined and any chart
library ships inside it.

> On Pi this package installs read-only. Every path below is relative to this
> skill's directory (Pi reports it). Write previews and the deck into the user's
> project, never into the skill directory.

## Workflow

### 0. Detect the mode

- **New deck** — from a topic or brief. Continue below.
- **From a document** — an outline, notes, or an existing PPT/PDF/Markdown
  source. Extract or read the content first, then continue.
- **Restyle** — an existing HTML deck that should adopt a template. Read it,
  keep its content, and rebuild it on a template (below).

### 1. Grouped discovery — one message

Ask everything that changes the build in **one** message (not a dribble). Skip
only items the brief already answers.

- **Occasion & audience** — where and to whom this is presented.
- **Length** — a band (short 5–10 / medium 10–20 / long 20+) or an exact count.
- **Source content** — paste, file, or "just the topic".
- **Images** — none / the user will provide / decide later.
- **Language / locale** — and whether CJK text is involved.
- **speaker notes** — **off unless the user asks**; the runtime still has the
  `N` overlay, and this package only writes notes on request.

### 2. Template selection — show, don't tell

1. Shortlist **three** templates with the picker (or read `templates/index.json`):

   ```bash
   node scripts/pick.mjs "<the user's own words>"
   node scripts/pick.mjs "founder pitch bold editorial" --scheme light --limit 3
   ```

   Lead with tone, not industry; treat `avoid_for` as a soft warning. See
   `references/selection.md`.

2. Build a **real cover preview** of each candidate with the user's actual
   title/subtitle into the project (e.g. `.slides/previews/<slug>.html`), then
   open them: `open <path>` (macOS), `xdg-open <path>` (Linux), `start <path>`
   (Windows). No browser? Point at `gallery.html` in this skill's directory
   instead — one page, all 34 looks.

3. Let the user choose; accept "you choose" and "mix".

### 3. Build

Clone `runtime/base.html` (it already inlines the `pi-slides` runtime), copy in
the chosen template's design system from `templates/<slug>/template.html`
(fonts, `:root` tokens, component classes), and author `<section class="slide">`
slides from the content. Set `data-fit` from the template family. Add
`data-build` to what should appear one step at a time. Full rules:
`references/adapt.md`. Design guardrails: `references/anti-slop.md`.

### 4. Make it offline

```bash
node scripts/inline-fonts.mjs <deck.html> --out <deck.html>
```

Then, for the chart templates (`cartesian`, `coral`, `retro-windows`), inline the
bundled `runtime/vendor/chart.umd.min.js` and drop the CDN `<script>`. Details,
CJK, and the no-network fallback: `references/portability.md`.

### 5. Fit check

No slide may scroll. If content overflows, split it into another slide. Verify at
1280×720 and the project's target viewport. Rules: `references/viewport-fit.md`.

### 6. Deliver

Open the file and report the path, the template, the slide count, and the keys:

`→` next (steps builds first) · `←` back · `Esc` overview · `N` notes ·
`F` fullscreen · `L` laser · `B` blackout · `Ctrl/⌘+P` → PDF.

## References

| Read | For |
| --- | --- |
| `references/selection.md` | the `index.json` fields, scoring, the cover-preview flow |
| `references/adapt.md` | preserve/replace/extend, the two template families, mapping onto the runtime |
| `references/presenter.md` | live keys, the notes overlay, print-to-PDF, laser, overview |
| `references/viewport-fit.md` | no in-slide scroll, density limits, splitting, `clamp()` |
| `references/portability.md` | offline fonts and charts, CJK, the fallback |
| `references/outline.md` | narrative arc, slide-count bands, slide-type vocabulary |
| `references/anti-slop.md` | the design rules and the decorations to avoid |

## Files in this skill

- `templates/` — the 34 vendored design templates and `index.json`. Read-only.
- `runtime/` — `pi-slides.js` / `pi-slides.css` / `base.html`, and
  `runtime/vendor/` (the pinned Chart.js). Read-only.
- `scripts/pick.mjs` — rank templates; `scripts/gallery.mjs` — rebuild the
  gallery (maintainers); `scripts/inline-fonts.mjs` — make a deck offline.
- `gallery.html` — the contact sheet of all templates.
