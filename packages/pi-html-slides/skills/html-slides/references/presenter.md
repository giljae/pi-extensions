# Presenting

A generated deck is one HTML file. Open it, press `F` for fullscreen, and present.
There is no server and no second window; notes and the timer are an in-tab overlay.

## Keys

| Key | Action |
| --- | --- |
| `→` `↓` `Space` `Enter` `PgDn` | next — reveals the next build, then advances the slide |
| `←` `↑` `PgUp` | back — steps back through builds, then to the previous slide |
| `Home` / `End` | first / last slide |
| `1`–`9` | jump to slide N |
| `Esc` | overview grid (click a thumbnail to jump); also closes overlays |
| `N` | speaker-notes overlay (current slide's notes, or none) |
| `F` | fullscreen |
| `L` | laser pointer (a dot follows the pointer) |
| `B` | blackout (blank the screen) |
| click | right half next, left half back; a click on a link/button is left alone |
| swipe | left/right to advance (touch) |
| `Ctrl/⌘ + P` | print → one slide per page as a PDF |

Progress bar and slide counter fade out when idle and return on movement.

## Speaker notes

Notes are **off by default**. When the user asks for them, write one string per
slide into the deck's notes block:

```html
<script type="application/json" id="speaker-notes">["Open with the problem.", "…"]</script>
```

The `N` overlay shows the string for the current slide. Because this is a
single-screen setup, the overlay is visible to the room too — use it between
slides, or on a laptop when the projector shows a separate window is unavailable.

## Print to PDF

`Ctrl/⌘ + P` lays out every slide on its own page at the design size, with no
chrome, so "Save as PDF" needs no extra setup. Open the overview (`Esc`) is never
included.

## Before you present

- Open the file with the network off and confirm it looks right (fonts and charts
  are inlined — see `portability.md`).
- Step through every slide once; confirm no slide scrolls and every build reveals
  in order.
- Press `F` once to confirm fullscreen.
