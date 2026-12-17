# Template selection

The library is 34 hand-built decks. Choosing is about **tone**, not industry:
a confident editorial deck can carry a tech talk, and a playful pastel deck can
carry a finance review if that is the feeling the user wants.

## `templates/index.json`

One object per template:

| Field | Use |
| --- | --- |
| `slug` | folder name under `templates/`; the id you pass around |
| `name` | display name |
| `tagline` | one-line description; good for previews |
| `mood` | emotional adjectives — match the user's *feeling* words |
| `occasion` | example contexts — a soft signal, never a hard filter |
| `tone` | voice/personality — "playful", "literary", "bold", … |
| `formality` | `low` … `high`; sanity-check against the audience |
| `density` | how much content a slide holds (`low`/`medium`/`high`) |
| `scheme` | `light` / `dark` / `mixed`; a hard signal if the user names one |
| `best_for` | the feeling plus example contexts; lead with this when you explain a pick |
| `avoid_for` | tone clashes — a **soft warning**, not a veto |
| `slide_count` | size of the demo deck; a hint at how many layouts it shows |

Each `templates/<slug>/` also has `template.json` (same metadata plus palette,
typography, and `navigation`) and `design.md` (the full color/typography/layout
spec). Read those once a template is shortlisted.

## The three layers

1. **Rank by metadata.** `node scripts/pick.mjs "<their words>"`. Add
   `--scheme light|dark|mixed`, `--formality <v>`, `--density <v>`, `--limit N`.
   The script prints slug, name, tagline, `best_for`, and the template path.
2. **Show real cover previews.** For each of three candidates, copy
   `templates/<slug>/template.html` into a project scratch dir and replace the
   cover slide's title/subtitle/author with the user's **real** words — a generic
   preview proves nothing. Open all three.
3. **Fall back to the gallery.** If no browser can be opened, send the user to
   `gallery.html` in this skill's directory (all 34 covers on one page).

Pick three that are **genuinely different** from each other — one close fit, one
warmer alternative, one wildcard that reinterprets the brief. Do not offer three
editorial decks when the brief is editorial.

## Matching rules

- Lead with `mood` + `tone` + `best_for`. Match the *feeling*.
- Treat `avoid_for` as a warning you mention, not a rule that removes a template.
  If the user explicitly asks for the look a template warns against, the user wins.
- Use `formality` and `density` to sanity-check: a `low`-formality, `low`-density
  template for a senior board deck is probably wrong — say so.
- Do not over-fit on `occasion`; it lists examples, not requirements.

## Ask about tone, not industry

Good: *"Should this feel polished and authoritative, or warm and design-led?"*
Bad: *"Is this for finance or tech?"*
