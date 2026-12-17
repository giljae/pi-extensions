# pi-html-slides

- **Author:** [@giljae](https://github.com/giljae)
- **Status:** Draft for approval
- **Date:** 2026-12-17
- **Tracking:** Vendors [`zarazhangrui/beautiful-html-templates`](https://github.com/zarazhangrui/beautiful-html-templates)
  (MIT). The runtime, skill, selection tooling, and docs are original.
- **Reference set (recon, not vendored):** `ToseaAI/awesome-html-slide-skills` (CC BY 4.0),
  `alchaincyf/huashu-design` (MIT), `op7418/guizang-ppt-skill` (AGPL-3.0 ⚠),
  `nicobailon/visual-explainer` (MIT), `open-slide/open-slide` (MIT),
  `stackblitz/bolt-slides` (MIT), `archlizheng/frontend-slides-editable` (MIT).
- **Builds on:** [`docs/designs/pi-design-skills.md`](pi-design-skills.md) (the shared vendoring
  core) and [`docs/designs/pi-startup-factory.md`](pi-startup-factory.md) (first-party package
  conventions: manifest, tests, changesets, release pipeline).

## Problem statement

Pi can write HTML, but asking for "a presentation" tends to produce one of two
disappointments: a generic, AI-looking deck (Inter on a purple gradient, centered
cards, `01/02/03` where order does not matter), or a blank page because the hard
part is never the CSS — it is choosing a visual direction and holding to it.

There is a mature, MIT-licensed answer to the *look*: **`beautiful-html-templates`**
ships 34 hand-crafted, single-file HTML decks, each with a `template.html`, a
machine-readable `template.json` (mood, tone, occasion, formality, density, scheme,
best_for/avoid_for), and a long-form `design.md` (colors, typography, component
grammar). Its own `AGENTS.md` describes the right workflow: ask about occasion and
mood, shortlist three templates, show title-slide previews, pick one, then build in
that template's system.

What the library does not ship is what a **live presentation** needs: a consistent
slide runtime (click-builds, speaker notes, laser pointer, overview grid, progress,
print-to-PDF), a selection aid a user can actually see, and a Pi-native skill that
runs the whole flow. That is the missing half this package adds.

## Scope

### Goals

- A new package `@giljae/pi-html-slides` that turns a topic or brief into a
  **single self-contained HTML deck** the user opens and presents from the file
  system — no server, no build step, no npm install at use time — and that **works
  offline**: the chosen template's Latin fonts and any chart library are inlined into
  the file, and CJK text uses a native system stack.
- The **34 templates from `beautiful-html-templates` (MIT), vendored** at a pinned
  commit, byte-for-byte, as the visual library. `templates/index.json` drives selection.
- One **first-party runtime** (`pi-slides`) that gives every generated deck the same
  live-presentation features: keyboard/clicker navigation, click-builds, speaker-notes
  overlay, laser pointer, overview grid, blackout, timer, progress bar, URL hash, and
  one-slide-per-page print. It is fit-agnostic, so a template keeps its native layout
  system (fixed 16:9 canvas *or* viewport) instead of being rewritten.
- **Easy selection, three layers**: metadata recommendation → real cover-slide previews
  in the browser → a one-page `gallery.html` contact sheet plus a zero-dependency
  `pick` CLI for keyword/facet filtering.
- A `html-slides` skill with a grouped discovery step, the show-don't-tell selection
  flow, an overflow/fit check, and anti-slop guardrails.
- A `/slides <topic>` prompt template so the Pi command matches the package.

### Non-goals

- A server, a presenter *window*, or audience-screen sync. The user chose single-file,
  single-screen presenting; notes and timer live in an in-tab overlay.
- An in-browser editor. `frontend-slides-editable` ports these same templates onto a
  heavy edit runtime; we deliberately do not.
- A React/Vite engine (`bolt-slides`) or an app (`open-slide`). They need a build step
  and do not fit "open one file and present".
- Vendoring `guizang-ppt-skill` (AGPL-3.0), `huashu-design` (too broad, Chinese-first,
  Python toolchain), `visual-explainer` (diagrams-first, not decks), or the CC BY
  awesome-list. Their ideas inform the design; none of their files ship.
- Guaranteeing pixel-faithful ports of every template. The skill authors decks *in a
  template's system*; templates are design references, not frozen artifacts.

### Anti-goals

- Shipping a template library that looks like one template recolored 34 times. Selection
  must lead with the template's *tone*.
- A deck that scrolls inside a slide. Overflow splits into more slides.
- A "single file" that silently breaks offline because a font or chart library was left
  on a CDN. The portability rules make the trade-off explicit.
- Hand-editing the vendored tree. Only the descriptor may change vendored output.

## Approaches considered

### Runtime integration (how the 34 templates and the live runtime relate)

| Approach | Decision | Rationale |
| --- | --- | --- |
| **One first-party runtime; templates are design systems + browse previews** | **Accepted** | Consistent live features across all 34; no fragile interception of each template's own nav; the skill already composes slides, so authoring on our runtime is not extra work. |
| Keep each template's own inline/deck-stage nav; layer a generic enhancement script that detects `.slide`/`deck-stage` and intercepts keys | Rejected | Two slide families (`<deck-stage><section>` vs `.slides>.slide` + hand-rolled keydown) make detection brittle, and builds require hijacking the template's own `next()`. High risk for a marginal reduction in authoring. |
| Vendor `frontend-slides-editable`'s 34 pre-ported decks (on its edit runtime) and strip editing | Rejected | Its runtime exists for editing we do not want; stripping it leaves a large, unfamiliar base and couples us to a second upstream. The edit runtime, viewport rules, and anti-slop notes are read as prior art only. |
| Ship each template as a fixed, locked deck the user only edits text in | Rejected | A deck is generated from the user's content, so slides must be authored; locked slots would fight the primary use. |

### Fit mode

| Approach | Decision | Rationale |
| --- | --- | --- |
| **Fit-agnostic runtime**: `data-fit="canvas"` (1920×1080 scaled, projector-faithful) or `data-fit="viewport"` (each slide fills the viewport) | **Accepted** | 10 templates are authored on a fixed 1920×1080 stage; 24 are authored viewport-first. The runtime only owns which slide is active, builds, and overlays — none of which depend on fit — so each template keeps its native unit system. **The fit follows the template's own family** (see the rule below); it is not a single global default. |
| Fixed 16:9 only | Rejected | Forces rewriting `vw`/`vh` sizing for 24 templates on every generation; risky and slow. |
| Viewport only | Rejected | Loses the "identical on any projector" property that line of business talks often want. |

### Template scope

| Approach | Decision | Rationale |
| --- | --- | --- |
| Vendoring `beautiful-html-templates` (34 templates + index.json) | **Accepted** | MIT, self-contained single-file decks, per-template metadata *and* a long-form design spec — the only source here that is both browsable and machine-selectable. |
| Author original templates instead | Rejected | 34 quality design systems is a project in itself; the library exists and is permissively licensed. |
| Full mirror of the repo | Rejected | ~66 MB including 102 README screenshots and a site; the skill needs only `templates/` (3.5 MB) and `index.json`. |

## Repository layout (delta)

```text
scripts/vendors/
  pi-html-slides.ts                     # NEW: descriptor for beautiful-html-templates
packages/
  pi-html-slides/                       # NEW
    package.json
    LICENSE                             # MIT, Copyright (c) 2026 giljae
    NOTICE                              # MIT attribution for beautiful-html-templates
    README.md
    UPSTREAM.json                       # generated
    gallery.html                        # generated contact sheet (relative paths, read-only-safe)
    prompts/
      slides.md                         # /slides <topic or brief>
    skills/
      html-slides/
        SKILL.md                        # first-party: the workflow
        templates/                      # vendored, never hand-edited
          index.json
          <slug>/{template.html,template.json,design.md}   # 34 of each
          8-bit-orbit/… creative-mode/deck-stage.js …      # 10 carry a local deck-stage.js
        runtime/
          pi-slides.js                  # first-party runtime (single file)
          pi-slides.css                 # first-party runtime styles
          base.html                     # skeleton deck with the runtime inlined + one sample section
          vendor/
            chart.umd.min.js            # pinned Chart.js UMD (MIT), hand-added, for chart templates
            CHARTJS-LICENSE             # Chart.js MIT text
        references/
          selection.md                  # index.json fields, scoring, preview flow
          adapt.md                      # preserve/replace/extend; deck-stage vs inline families
          presenter.md                  # live keys, notes overlay, timer, print, laser, overview
          viewport-fit.md               # no in-slide scroll; density limits; clamp; splitting
          portability.md                # offline: inline Latin fonts/charts; native CJK stack
          outline.md                    # narrative arc, slide-count bands, speaking notes
          anti-slop.md                  # the design guardrails
        scripts/
          pick.mjs                      # zero-dep keyword/facet picker
          gallery.mjs                   # builds gallery.html from index.json (dev-time)
          inline-fonts.mjs              # fetch a deck's Google Fonts and emit base64 @font-face
    tests/
      vendor.test.ts
      package.test.ts
      runtime.test.ts
      pick.test.ts
tests/
  pi-html-slides-transforms.test.ts     # descriptor unit test
docs/
  designs/pi-html-slides.md             # this document
.changeset/<id>.md
README.md                               # add a row
NOTICE                                  # add a vendor attribution line
```

No workflow change: `vendor-sync.yml` discovers `scripts/vendors/*.ts` by glob and
`release.yml` is package-agnostic.

## Vendored content

A lean mirror of `zarazhangrui/beautiful-html-templates` (MIT, no release tags — pin a
commit; recon HEAD was `e5e204fb1f3b06290846e7dcd7aceddabeceec8c`, dated 2026-06-09;
re-resolve at implementation and record the SHA in `UPSTREAM.json`).

- `include`: `{ from: "templates", to: "skills/html-slides/templates" }`
- `files`: `{ from: "index.json", to: "skills/html-slides/templates/index.json" }`
- `transforms`: **none**. The templates ship unchanged; the Pi layer lives in first-party
  files next to them.
- Excluded by not being included: `screenshots/` (102 PNGs), `scripts/`, the upstream
  `README.md`, `AGENTS.md`, `package.json`, and repo metadata.

One third-party asset is **hand-added, not vendored**, because the vendor core is one
repo per package and `UPSTREAM.json` is one record per package: a pinned **Chart.js**
UMD build, for the three chart templates (`cartesian`, `coral`, `retro-windows`). It is
committed under `skills/html-slides/runtime/vendor/` with its MIT license, recorded in
`NOTICE`, and guarded by a test that asserts its version marker. This is the same
"hand-added, outside the hashed roots" pattern as a package `LICENSE`.

Facts the design relies on (verified during recon):

- 34 template directories, each with `template.html`, `template.json`, and `design.md`
  (`index.json` declares `template_count: 34`).
- Two slide families: **10** use a `<deck-stage>` web component with a local
  `deck-stage.js` (fixed 1920×1080, scaled, notes JSON, print); **24** use a hand-rolled
  inline `.slides > .slide.active` script (viewport-first, `vw`/`vh` sizing).
- 33/34 load fonts from Google Fonts via CDN; 3 (`cartesian`, `coral`, `retro-windows`)
  also load Chart.js from a CDN. Both are removed and inlined by the offline step, so the
  delivered deck makes no external requests.

`UPSTREAM.json` records repo, commit, `transforms: []`, and per-file SHA-256 scoped to
`skills/html-slides/templates/**`.

### Why no transforms

The vendored tree is a pure data library with no host-coupled prose: no command names,
no Claude-Code paths, no installer instructions. Byte-for-byte fidelity keeps `--check`
meaningful and makes the "never hand-edit" rule enforceable. The Pi-specific reading
(which template, how to present, how to adapt) belongs in `SKILL.md` and `references/`,
which are first-party and therefore outside the hashed roots.

## The first-party runtime (`pi-slides`)

One dependency-free script + stylesheet, inlined into every generated deck so the file
is self-contained. It owns only presentation mechanics; it never imposes a look.

**DOM contract**

- `<pi-deck data-fit="canvas|viewport" data-design-width="1920" data-design-height="1080">`
  wraps the slides.
- `<section class="slide">` is a direct child; the first is active on load.
- **Builds**: any descendant with `data-build` stays hidden until its step. Elements
  reveal in document order; a numeric `data-build="2"` sets an explicit step. Advancing
  reveals the next build before moving to the next slide; going back steps back through
  builds first.
- **Notes**: `<script type="application/json" id="speaker-notes">["…","…"]</script>`,
  one string per slide (the `deck-stage` convention, so notes are portable between the
  two families).

**Features**

| Feature | Key / behavior |
| --- | --- |
| Next / previous (reveals builds first) | `→` `↓` `Space` `Enter` `PgDn` / `←` `↑` `PgUp`; click right/left half; touch swipe |
| Jump | `Home` `End`, digit keys, URL hash `#/n` (works on `file://`) |
| Overview grid | `Esc` — scaled thumbnails, click to jump |
| Speaker notes + timer + next-slide title | `N` — in-tab overlay (single screen, per the chosen scope) |
| Laser pointer | `L` — a dot follows the pointer |
| Blackout | `B` — blank the screen |
| Fullscreen | `F` |
| Progress bar + slide counter | auto-hide chrome on idle |
| Print to PDF | `@media print` lays one slide per page at design size |
| Reduced motion | `prefers-reduced-motion` disables transitions/build animation |

Fit: `canvas` scales a fixed design canvas with `transform: scale()` and letterboxes on
black (recalcs on resize); `viewport` lets each slide fill the viewport with the
template's own responsive CSS. **The fit follows the chosen template's family**, because
the two families are not interchangeable: a `deck-stage` template's `<section>` is a
literal `1920×1080` box and its `vw`/`vh` type assumes the scaled stage, so it needs
`data-fit="canvas"`; an inline `.slide` template is authored for `100%` viewport and
needs `data-fit="viewport"`. The skill sets `data-fit` from the template family (and the
template's `template.json` `navigation` value is the tell). `canvas` can be forced for a
viewport template when the user explicitly wants identical output on any screen.

`runtime/base.html` is the canonical skeleton: the runtime inlined, one example
`<section>`, and (optionally) a `speaker-notes` JSON block. A test asserts `base.html`
embeds the current `pi-slides.js`/`pi-slides.css` byte-for-byte so the two do not drift.

## The skill (`skills/html-slides/SKILL.md`)

Frontmatter `name: html-slides`; description states the trigger (create/convert a
web presentation/slide deck, choose a template, present from a single HTML file).

Workflow:

0. **Detect mode** — new deck; enhance an existing HTML deck; or build from a supplied
   outline/document.
1. **Grouped discovery** (one message, not a dribble) — occasion/purpose, audience,
   length band, source content, images (no / yes / later), language/locale, and whether
   to add speaker notes (**off unless the user asks**). Skipped only when the brief
   already answers every item.
2. **Template selection (show, don't tell)** —
   a. Run `scripts/pick.mjs "<their words>"` (or read `templates/index.json`) to shortlist
      **three** templates by mood/tone/occasion/formality/density/scheme. Lead with tone,
      not industry; treat `avoid_for` as a soft warning.
   b. Build a **cover-slide preview** of each with the user's real title/subtitle into the
      project's preview directory, and open them (`open` / `xdg-open` / `start`). If no
      browser is available, point at `gallery.html` instead.
   c. Let the user pick; accept "you choose" and "mix".
3. **Build** — clone the chosen template's design system (`design.md` tokens + the
   relevant CSS and component grammar from `template.html`) onto the `pi-slides` runtime;
   author `<section>` slides from the content; add `data-build`; write the notes JSON
   **only if the user asked**. Preserve fonts/palette/grid/decoration; replace
   copy/numbers/placeholders; extend with missing layouts **in the same system**. Rules
   live in `references/adapt.md`.
4. **Make it offline** — run `scripts/inline-fonts.mjs` on the deck to fetch the chosen
   template's Google Fonts and replace the `<link>`s with base64 `@font-face` rules; if a
   chart template was chosen, inline `runtime/vendor/chart.umd.min.js` and drop the CDN
   script. If the generation machine has no network, fall back to the layered system
   stack and say so. Rules live in `references/portability.md`.
5. **Fit check** — no in-slide scrolling; split overflowing slides; verify at 1280×720
   and one project-style viewport.
6. **Deliver** — open the file, report the path, the template, the slide count, and the
   keys (`→` next, `Esc` overview, `N` notes, `F` fullscreen, `L` laser, `B` blackout).

References are read on demand: `selection.md`, `adapt.md`, `presenter.md`,
`viewport-fit.md`, `portability.md`, `outline.md`, `anti-slop.md`.

## Selection layer (the "easy to choose" goal)

1. **Metadata recommendation** — `templates/index.json` (vendored) carries
   `mood`, `occasion`, `tone`, `formality`, `density`, `scheme`, `best_for`, `avoid_for`
   per template. The skill ranks against the user's words.
2. **A picker CLI** — `skills/html-slides/scripts/pick.mjs`, zero dependency, reads
   `index.json` relative to itself (read-only safe) and prints ranked matches with slug,
   name, tagline, `best_for`, and the template path. Flags: `--scheme light|dark`,
   `--formality`, `--density`, `--limit N`, `--json`. This is the scriptable core; the
   skill can also just read the JSON.
3. **A gallery contact sheet** — `gallery.html`, generated at build time by
   `scripts/gallery.mjs` from `index.json` and committed. A responsive grid of lazily
   loaded `<iframe src="templates/<slug>/template.html">` cards, each scaled down with
   the template's name/tagline and a click-through to the full deck. One page shows all
   34 looks. It uses relative paths, so it opens straight from the read-only install
   directory — nothing is written at runtime.

During a session, per-deck **cover previews** go to the user's project, never into the
installed package (which is read-only).

## Prompt template

`prompts/slides.md` is hand-written. Frontmatter sets `description` and
`argument-hint: "<topic or brief>"`; the body tells Pi to use the `html-slides` skill for
`${@:-the presentation}` and to follow the workflow end to end (discovery → template
previews → build → open the file). It mirrors `/ui-ux` and `/blueprint`.

## Manifest, license, docs

```jsonc
{
  "name": "@giljae/pi-html-slides",
  "version": "0.0.0",
  "description": "Beautiful single-file HTML presentations for the Pi coding agent: 34 MIT templates (vendored from beautiful-html-templates) plus a live-presentation runtime and an easy template picker. Not affiliated with the template author.",
  "license": "MIT",
  "repository": { "type": "git", "url": "https://github.com/giljae/pi-extensions.git", "directory": "packages/pi-html-slides" },
  "keywords": ["pi-package", "slides", "presentation", "html", "deck", "templates", "keynote"],
  "publishConfig": { "access": "public" },
  "type": "module",
  "files": ["skills", "prompts", "README.md", "LICENSE", "NOTICE"],
  "pi": { "skills": ["./skills"], "prompts": ["./prompts/*.md"] }
}
```

- `templates/` sits under `skills/html-slides/`, so `files: ["skills", …]` already ships
  it; no separate entry is needed. `gallery.html` is listed explicitly.
- `type: "module"` (first-party `.mjs` scripts run under Node 22); the vendored
  `deck-stage.js` is only ever loaded by a browser opening a template preview, never
  `require()`d by our tools.
- `LICENSE` is our MIT (Copyright (c) 2026 giljae). `NOTICE` carries the
  `beautiful-html-templates` MIT attribution and the Chart.js MIT attribution; the
  README repeats the template attribution and says "not affiliated with the author".
- `README.md`: what the package is, `pi install npm:@giljae/pi-html-slides`, `/slides`,
  the skill flow, the 34-template gallery, the runtime keys, the portability notes,
  MIT attribution.
- Version starts at `0.0.0`; first release is a `patch` changeset to `0.0.1`.

## Testing

- `tests/pi-html-slides-transforms.test.ts` — the descriptor pins the repo and a commit,
  maps `templates` and `index.json` to `skills/html-slides/templates/**`, declares an
  empty `transforms` array explicitly, and sets `packageDir`.
- `packages/pi-html-slides/tests/vendor.test.ts` — `checkVendor(spec)` is true;
  `templates/index.json` parses and declares 34 templates; all 34 slug directories exist
  and each has `template.html`, `template.json`, and `design.md`; the 10 `deck-stage`
  templates carry a local `deck-stage.js`.
- `packages/pi-html-slides/tests/package.test.ts` — manifest name, MIT, `pi-package`
  keyword, non-empty `files`, `pi.skills`, `pi.prompts`, `repository.directory`,
  `LICENSE` and `NOTICE` present; `gallery.html` present.
- `packages/pi-html-slides/tests/runtime.test.ts` — `runtime/base.html` contains the
  current `pi-slides.js` and `pi-slides.css` byte-for-byte; `base.html` has a `<pi-deck>`,
  a `data-build` element, and a `speaker-notes` JSON block.
- `packages/pi-html-slides/tests/pick.test.ts` — `node scripts/pick.mjs "<query>" --json`
  returns a ranked list whose slugs all exist; facet flags filter; unknown query returns
  an empty list, not an error.
- `packages/pi-html-slides/tests/offline.test.ts` — `runtime/vendor/chart.umd.min.js`
  exists and carries the pinned version marker, with `CHARTJS-LICENSE` beside it;
  `scripts/inline-fonts.mjs` on a fixture HTML with a Google Fonts `<link>` emits a
  `@font-face` block and removes the `<link>`, and is a no-op (with a printed warning) on
  input that has no font link.
- `packages/pi-html-slides/tests/skill.test.ts` — `SKILL.md` frontmatter has
  `name`/`description`; every `references/*.md` it names exists.
- Repo-level `tests/packages.test.ts` covers the manifest automatically.

## Verification

Offline (CI, every PR):

- `npm run check` (typecheck + vitest) passes.
- `npm run vendor:check` reports `pi-html-slides: ok`.
- `node scripts/gallery.mjs` regenerates `gallery.html`; a diff check confirms the
  committed file is current.

Live (before the README claims support):

1. `pi install npm:@giljae/pi-html-slides`; confirm the `html-slides` skill loads,
   `/skill:html-slides` resolves, and `/slides` expands.
2. Run one end-to-end deck from a real brief: select a template via previews, generate the
   file, open it from `file://`, and confirm — no in-slide scroll; `→` steps builds then
   advances; `Esc`/`N`/`F`/`L`/`B` work; `Ctrl+P` gives one page per slide.
3. **Offline check**: open the generated file with the network disabled (or DevTools
   offline) and confirm the fonts render and a chart template still draws — i.e. the deck
   makes no external requests. A CJK deck intentionally falls back to the system stack.
4. Open `gallery.html` from the install directory and confirm all 34 previews render.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| A generated deck ports a template badly (fonts, palette, or grid drift) | Off-brand, "template recolored" output | `references/adapt.md` preserve/replace/extend rules; the skill works from the template's own `design.md` tokens; `anti-slop.md` names the failure modes |
| 24 templates are viewport-first, not fixed-canvas | Canvas mode would require rewriting their units | Fit-agnostic runtime: `data-fit="viewport"` keeps the template's native system; `canvas` is opt-in |
| CDN fonts or Chart.js when presenting offline | A live deck falls back or shows a blank chart | Offline is the default: `scripts/inline-fonts.mjs` base64-inlines the chosen template's Latin fonts, chart templates inline the vendored `chart.umd.min.js`, and CJK uses a native system stack; the live verification opens the file with the network off |
| A template's demo deck is short, but the user's content is long | Overflowed or padded slides | `viewport-fit.md` density limits + "split, never scroll"; the skill designs the missing layouts in-system |
| The gallery's 34 iframes are heavy | Slow first open | `loading="lazy"`, scaled fixed-size cards; the gallery is a browse aid, not a build dependency |
| Upstream renames a template or moves `index.json` | Sync silently drops templates | `--check` blocks drift; `vendor.test.ts` asserts a floor (`>= 34`) and the per-slug `template.json`; the descriptor fails loudly if the mapped paths are absent |
| Installed package is read-only | Runtime writes (gallery, previews) fail | Everything the package ships is pre-generated and relative; all generated previews go to the user's project |
| A user skill/prompt named `html-slides` or `/slides` collides | One wins, a warning | Documented in the README; the skill and the prompt are separate namespaces |

## Dedup map (what came from where)

| Source | License | Used for | Disposition |
| --- | --- | --- | --- |
| `beautiful-html-templates` | MIT | 34 templates + `index.json` | **Vendored** (templates + index only) |
| `frontend-slides-editable` | MIT | viewport-fit rules; anti-slop list; proof that the 34 can share a runtime | Prior art only (no files) |
| `visual-explainer` | MIT | the "never" design list; single-file + render-by-opening discipline | Prior art only |
| `huashu-design` | MIT | template-decoration / anti-slop content rules; brand-asset care | Prior art only (too broad to ship) |
| `guizang-ppt-skill` | **AGPL-3.0** | presenter-mode feature list (notes, timer, laser, overview) | Prior art only; **not vendored** |
| `bolt-slides` | MIT | slide-type vocabulary for the outline reference | Prior art only (React) |
| `open-slide` | MIT | — | Not used |
| `awesome-html-slide-skills` | CC BY 4.0 | discovery/README of the ecosystem | Not used |

## Rollout

1. Add `scripts/vendors/pi-html-slides.ts` and its descriptor unit test.
2. Vendor the tree (`npx tsx scripts/run-vendor-sync.ts pi-html-slides`), add
   `UPSTREAM.json`, and add the vendor integrity test.
3. Author the first-party runtime (`pi-slides.js`/`.css`, `base.html`), the hand-added
   `runtime/vendor/chart.umd.min.js` + `CHARTJS-LICENSE`, `scripts/inline-fonts.mjs`, and
   their tests.
4. Author `SKILL.md`, the `references/*.md`, `scripts/pick.mjs`, `scripts/gallery.mjs`,
   `gallery.html`, and `prompts/slides.md`.
5. Add `package.json`, `LICENSE`, `NOTICE` (template + Chart.js attribution),
   `README.md`, and the slug test.
6. Run the offline suite, then `npm publish --dry-run --workspace packages/pi-html-slides`;
   add the `patch` changeset and commit. `release.yml` publishes `0.0.1` on merge.

Rollback is a revert of the package and descriptor commits; nothing publishes until the
changeset is merged.

## Provenance and license

MIT, Copyright (c) 2026 giljae for the runtime, skill, selection tooling, and docs. The
34 templates are MIT, Copyright their upstream authors, vendored from
`zarazhangrui/beautiful-html-templates` and attributed in `NOTICE` and the README.
Not affiliated with the upstream author.

## Decisions made during the builder check

No blocking questions remain. Three points the draft left open are settled here:

1. **Fit default** — there is no single default. Fit follows the template family
   (`deck-stage` → `canvas`, inline → `viewport`); the skill reads `template.json`'s
   `navigation` value to choose. Forcing `canvas` stays available on request.
2. **Speaker notes** — **off by default**. The user does not want them unless asked; the
   runtime still ships the `N` notes overlay, and discovery offers notes as an opt-in.
3. **Offline by default** — the deck must present with no network. The skill inlines the
   chosen template's Latin fonts (`inline-fonts.mjs`), inlines the pinned Chart.js UMD for
   the three chart templates, and uses a native CJK stack (CJK webfonts are too large to
   inline). If the generation machine is offline, the skill falls back to a layered system
   stack and says so.
