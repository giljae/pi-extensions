# Fitting a slide

**No slide scrolls.** A projected slide is a fixed frame; if content does not fit,
it is two slides. This is the one rule a deck must never break.

## The frame

The runtime puts each slide in a stage:

- `data-fit="canvas"` — a fixed `1920×1080` canvas scaled to the viewport
  (letterboxed). Design inside the canvas in `px` (or `clamp()` that resolves
  within it).
- `data-fit="viewport"` — each `.slide` fills the viewport. Size with `%`,
  `vw`/`vh`, and `clamp()`.

`pi-deck > .slide` is `position: absolute; inset: 0`, so the slide's box is the
frame — a child that overflows it is content that does not fit.

## Density limits per slide

| Slide type | Maximum |
| --- | --- |
| Title | 1 heading + 1 subtitle + optional tagline |
| Content | 1 heading + 4–6 bullets **or** 1 heading + 2 short paragraphs |
| Feature grid | 1 heading + 6 cards |
| Code | 1 heading + 8–10 lines |
| Quote | 1 quote (≤ 3 lines) + attribution |
| Image | 1 heading + 1 image (≤ ~60% of the frame height) |

Content over the limit is not "tight" — split it and continue on the next slide.
A terminal table of 4+ rows or 3+ columns belongs on its own slide.

## Type that scales

- Prefer `clamp(min, preferred, max)` over fixed `px` for headings and body.
- Body text for a projected deck: roughly `>= 24px` at the design size; labels
  `>= 16px`. Never go below `12px` for anything a reader must read.
- Keep body contrast at `>= 4.5:1`.
- Give every image a `max-height` relative to the frame.

## Verify

- At `1280×720` and at the project's target viewport, confirm each slide fills the
  frame with no overflow and no scrollbar.
- If a slide overflows only in canvas mode, the content is too dense — split it;
  do not scale the canvas down.
