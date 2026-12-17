# Anti-slop

Agents converge on a handful of looks. The template already fights that; these
rules keep the generated slides from drifting back.

## Never

- **Inter, Roboto, Arial, or bare `system-ui` as the only font.** The template
  picks distinctive faces — keep them. (A curated native CJK stack is the correct
  choice for CJK; that is not a generic fallback.)
- **Purple or fuchsia gradients.** Especially on white. The most common tell.
- **Glassmorphism**, frosted cards, and soft blurred blobs.
- **Gradient text** and gradient backgrounds used as decoration.
- **Emoji as icons** or as bullets.
- **`01 / 02 / 03`** numbering when the items are not actually sequential.
- **Centered everything.** Asymmetry and a real grid read as designed; a centered
  stack reads as default.
- **A colored accent bar on a rounded card**, or a card for every block.
- Clip art, mascots, and hand-drawn SVG people.

## Template decoration to delete

The template's own ornament is part of its identity — keep it. What to remove is
the *generic* decoration an agent adds on top:

- an all-caps kicker above every heading, regardless of need
- title punctuation like `A · B · C` mid-dot chains
- a lone `→` on the end of every button or link
- one word of a heading recolored for no reason
- the same background image or shape on every slide

## Readability floors (not negotiable, even in a bold style)

- Body `>= 24px` at the design size for a projected deck; labels `>= 16px`.
- Crowded colors / dark UI: body contrast `>= 4.5:1`.
- Real content, not lorem ipsum or "Title text". If a number is unknown, leave an
  honest placeholder rather than inventing one.
- Whitespace is composition, not missing content — do not fill it with clutter.

## The one test

Before delivering, look at the first slide and ask: *could this be any deck on any
topic?* If yes, it has drifted — rebuild it from the template's design system.
