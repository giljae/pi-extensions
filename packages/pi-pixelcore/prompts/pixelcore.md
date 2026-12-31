---
description: Make lit, layered pixel art — a still, a loop, a game, a character sheet, or a UI screen
argument-hint: "<brief>"
---
Use the `pixelcore` skill to make: ${@:-a pixel-art scene}

Follow the skill's own method end to end:

1. Take the brief apart: name the deliverable (still, loop, film, game, character sheet, UI),
   its frame size, and a budget in minutes; say what is still open.
2. Start a project in a scratch directory with `node <skill-dir>/scripts/new-project.mjs`,
   never inside the read-only package.
3. Build in the six families (plane, shape, form, material, light, motion); light is computed,
   never painted. Pick the message by what it does, not by its noun.
4. Look after every change: `node <skill-dir>/scripts/preview.mjs` for a browser-free frame,
   or a Chrome capture; measure before you decide.
5. Hand over through `node <skill-dir>/scripts/round.mjs --handover`, and say what falls short.

Read the skill's `references/` on demand rather than all at once.
