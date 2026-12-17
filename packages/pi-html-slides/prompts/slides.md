---
description: Build a single-file HTML presentation — pick a template, generate the deck, present it
argument-hint: "<topic or brief>"
---
Use the `html-slides` skill to build a single self-contained HTML presentation for: ${@:-the presentation}

Follow the skill's workflow end to end:

1. Grouped discovery in one message (occasion, audience, length, source, images, locale);
   speaker notes stay off unless the user asks.
2. Template selection with `node scripts/pick.mjs "<their words>"`, then three **real** cover
   previews built from the user's title and opened in the browser (or point at `gallery.html`).
3. Build on the `pi-slides` runtime (`runtime/base.html`), using the chosen template's design
   system; set `data-fit` from the template family and add `data-build` where it helps.
4. Make it offline with `node scripts/inline-fonts.mjs`, and inline the bundled Chart.js for
   the chart templates.
5. Check that no slide scrolls, then open the file and name the keys.

Read the skill's `references/` on demand rather than all at once.
