# Adapting a template

A template is a **design system**, not a frozen artifact. You author the deck's
slides from the user's content and give them the template's look.

## Start from the runtime

Clone `runtime/base.html`. It already inlines `pi-slides.css` and
`pi-slides.js` and shows the DOM contract:

```html
<pi-deck data-fit="viewport" data-design-width="1920" data-design-height="1080">
  <section class="slide">…</section>
  <section class="slide">…</section>
</pi-deck>
<script type="application/json" id="speaker-notes">[]</script>
```

Then copy the chosen template's visual system out of `templates/<slug>/template.html`
into the `<head>`: the Google Fonts link (later inlined), the `:root` custom
properties, and the component/slide classes the template defines. Do **not** copy
the template's own navigation `<script>` — the runtime replaces it.

## Two families, two fit modes

Read `templates/<slug>/template.json` → `navigation`:

- **`"deck-stage runtime …"`** — the `<section>` is a literal `1920×1080` box and
  the type uses `vw`/`vh` against that scaled stage. Use
  `data-fit="canvas"` and keep the 1920×1080 canvas.
- **anything else** — the template is authored for a full viewport (`100%`). Use
  `data-fit="viewport"` and keep its `%`/`clamp()` sizing.

Force `canvas` on a viewport template only when the user wants output that looks
identical on every screen.

## Preserve / replace / extend

**Always preserve (the design system):** the fonts and their weights, the `:root`
palette, the layout grid, the slide-level classes, the decorative vocabulary
(corner brackets, paper grain, geometric marks), and the navigation *behavior*.

**Always replace (the user's content):** headlines, body copy, numbers and stats,
names/dates/attributions, chrome tokens like `[Topic]` / `[Year]`, and image
placeholders (replace with the real image at the same dimensions).

**Extend, do not bail:** if a slide needs a layout the template lacks, design it in
the template's own system — same fonts, palette, spacing rhythm, decorations, and
component grammar. A slide that looks like a different template grafted on has
failed; redo it. Never mix two templates.

## Steps

- Add `data-build` to elements that should appear one click at a time (a
  punchline, each step of a process, list items). The runtime reveals them in
  document order before advancing.
- Add real images at the same dimensions as the template's placeholder.
- Update any page-number chrome the template uses (`NN / TT`).
- Set the document `<title>` to the deck's real title.
- Keep one idea per slide; split instead of shrinking (`viewport-fit.md`).

## Previews and evidence

Cover previews are throwaway: write them to a project scratch dir and delete them
before delivery. Never write generated files into the installed skill directory —
it is read-only.
