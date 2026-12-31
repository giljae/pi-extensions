# pi-pixelcore

- **Author:** [@giljae](https://github.com/giljae)
- **Status:** Approved
- **Date:** 2026-12-31
- **Tracking:** None. Downstream port of [`xikhar/pixelcore`](https://github.com/xikhar/pixelcore).
- **Builds on:** [`docs/designs/pi-design-skills.md`](pi-design-skills.md) (the shared vendoring
  core, the package conventions, the release pipeline),
  [`docs/designs/pi-blueprint.md`](pi-blueprint.md) (a small hand-written Pi layer beside a
  vendored tree, and the fail-loud host-note + frontmatter-note transforms), and
  [`docs/designs/pi-html-slides.md`](pi-html-slides.md) (a vendored tree that ships binary
  assets and is consumed by Node tooling).

## Problem statement

Pi cannot make pixel art. `xikhar/pixelcore` (MIT, Copyright (c) 2026 Shikhar) is an Agent
Skill that turns a brief — words, a photo, a painting, a sketch, a screenshot of the user's
own game — into lit, layered, living pixel art: stills, posters, seamless loops, films,
games, UI screens and animated character sheets. It builds everything on a bundled
zero-dependency WebGL2 engine (~260 plain ES modules) with deferred 2D light, a fitted
palette, kits and motion operators, and it ships Node tools to plan, draw without a browser,
capture, judge and record (`new-project`, `preview`, `shot`, `record`, `round`, `selftest`).

The skill is a `SKILL.md` plus `references/`, `assets/` and `scripts/`. Pi reads the Agent
Skills format directly, so this is a content port with a thin host adaptation, not a rewrite.
Nothing in the tree depends on Claude Code except one path variable in `SKILL.md`.

## Scope

### Goals

- A mirror of `skills/pixelcore/**` at a pinned commit, byte-for-byte except for two named,
  fail-loud transforms. Plus the root `CHANGELOG.md`, remapped into the skill directory so
  the in-skill pointers to it resolve.
- A new package `@giljae/pi-pixelcore` on the shared vendoring core, so the existing
  `vendor-sync` and `release` workflows cover it with no change.
- A `/pixelcore <brief>` prompt template, matching the Pi convention of a small explicit
  layer beside the vendored tree.
- The full toolchain works on Pi: `new-project.mjs`, `preview.mjs` (no browser, no GPU),
  `shot.mjs`, `record.mjs` (PNG/MP4/GIF), `round.mjs`, `ref.mjs`, `tone.mjs`, `selftest.mjs`.

### Non-goals

- Vendoring the upstream marketing surface: the root `README.md` (gallery screenshots and
  prose aimed at the GitHub front page) and `.gitignore`.
- Shipping or installing Node dependencies, Chrome, or ffmpeg. The engine and the scripts
  have **no** npm dependencies; Chrome/Chromium and ffmpeg are external tools the user
  already has or installs, exactly as upstream intends.
- Any extension, custom tool, or MCP server. This package is a skill plus one prompt template.
- Rewriting the engine, the scripts, the references, the pages or the gallery.
- Patching `harness.mjs`'s Chrome lookup. Its `CHROME_PATHS` covers macOS and Linux only;
  `CHROME=` / `CHROME_PATH=` already override it, and a code patch would be a third transform
  to maintain against a fast-moving upstream.

### Anti-goals

- Hand-editing the vendored tree. Only the descriptor and its transforms may change it.
- A transform that skips silently when upstream wording moves.
- Dropping `assets/gallery/**` to save size. It is referenced as style input
  (`references/gallery.md`, `references/references.md`, `references/scenes.md`, the
  `refkit.mjs crop` example), so shrinking the package at the cost of dangling references is
  the wrong trade.

## Approaches considered

| Approach | Decision | Rationale |
| --- | --- | --- |
| **Full skill mirror** (`skills/pixelcore/**` + remapped `CHANGELOG.md`, two fail-loud transforms) | **Accepted** | The gallery is referenced as style input, not just decoration; adding a subset rule means a third transform and drift risk. ~21 MB for a package whose deliverable is 21 MB of engine and reference art is proportionate. |
| Gallery-excluded mirror (`assets/gallery/**` dropped, ~11 MB) | Rejected | Breaks `references/gallery.md` and the `refkit.mjs crop` example, and the fix is editing the vendored tree — the one thing the repo forbids. |
| Install-only, no package (tell the user to `npx skills add xikhar/pixelcore`) | Rejected | The repo exists to publish Pi packages from this scope; upstream is not a Pi package, and an install-only path leaves no `UPSTREAM.json`, no `--check`, and no release. |
| Reimplement the engine or the scripts as a Pi extension | Rejected | The engine is 7.7 MB of WebGL2 that is entirely host-agnostic and browser-only; the scripts are plain Node ESM. A reimplementation adds maintenance and diverges from the pin for no capability. |

One thing is decided by the environment rather than by preference: an installed Pi package is
read-only, so a work directory cannot live inside the skill. Upstream already has the right
shape — `new-project.mjs` copies the starter and the engine into a project directory and the
scripts serve `process.cwd()` — so the Pi note points users at a scratch project directory
rather than at the package.

## Repository layout (delta)

```text
scripts/vendors/
  pi-pixelcore.ts                    # NEW: descriptor + pi-skill-dir / pi-host-note transforms
packages/
  pi-pixelcore/                      # NEW
    package.json
    LICENSE                          # MIT, Copyright (c) 2026 Shikhar
    NOTICE                           # vendored attribution
    README.md
    UPSTREAM.json                    # generated
    prompts/
      pixelcore.md                   # hand-written Pi adapter: /pixelcore <brief>
    skills/
      pixelcore/                     # vendored, never hand-edited
        SKILL.md
        CHANGELOG.md                 # remapped from the repo root
        references/*.md              # 17 files
        assets/{engine,rows,pages,starter,examples,gallery}/
        scripts/*.mjs + scripts/lib/*.mjs + scripts/selftest/
    tests/vendor.test.ts
tests/
  pi-pixelcore-transforms.test.ts    # NEW: descriptor + transform unit tests
docs/designs/pi-pixelcore.md         # this document
```

No workflow change: `vendor-sync.yml` discovers `scripts/vendors/*.ts` by glob and
`release.yml` is package-agnostic.

## The `@giljae/pi-pixelcore` package

### Vendored content

A mirror of `xikhar/pixelcore` at the pinned commit
`d136d716ee02b6f2df9df9ccdcaea386108ba0e3` (version `0.4.0`, 2026-12-27; upstream publishes no
release tags — re-resolve at implementation time and record the SHA in `UPSTREAM.json`).

- `include` (source root → dest root):
  - `skills/pixelcore` → `skills/pixelcore`
- `files` (single files, remapped):
  - `CHANGELOG.md` → `skills/pixelcore/CHANGELOG.md`

That is 426 files, ~21 MB, dominated by `assets/engine/` (7.7 MB, ~290 `.js` + ~60 `.mjs`
and `.glsl.js`) and `assets/gallery/` (9.6 MB across `generated/`, `kits/`,
`made-with-engine/`, `source/`). `UPSTREAM.json` records the repo, commit, transform names,
and per-file SHA-256, scoped to `skills/pixelcore/**`.

The remap is deliberate: `scripts/lib/rows.mjs` tells the agent that preset values live in
`CHANGELOG.md` ("Upgrading from 0.3.0"), and the upstream `README.md` upgrade path points at
it too. Putting it at `skills/pixelcore/CHANGELOG.md` keeps that relative pointer valid
inside the shipped tree.

### Transforms (the only adaptation)

Both are fail-loud: a missing or ambiguous anchor throws, never skips. Both are exported by
name (`piSkillDir`, `piHostNote`) so the unit tests can call `apply` directly, as in
`scripts/vendors/pi-blueprint.ts`.

- **`pi-skill-dir`** — `include` matches `skills/pixelcore/SKILL.md` only. Upstream's opening
  paragraph says paths are relative to `` (`${CLAUDE_SKILL_DIR}`) ``, a Claude Code variable
  Pi does not define. Replace the exact substring `` `${CLAUDE_SKILL_DIR}` `` with
  `` the directory holding `SKILL.md` ``, once. Asserts the anchor appears exactly once.
  Everywhere else in the tree (`references/**`, `scripts/**`, `assets/**`) is already
  host-neutral — this is the only occurrence in the whole repo.
- **`pi-host-note`** — `include` matches `skills/pixelcore/SKILL.md` only. Insert one
  blockquote after the frontmatter. Its first sentence is the fixed marker
  `On Pi, invoke this skill with` (the string the tests assert appears exactly once):
  1. On Pi, invoke with `/skill:pixelcore` or the `/pixelcore` prompt template.
  2. The installed package is read-only: make a scratch project directory, start it with
     `node <skill-dir>/scripts/new-project.mjs`, and run every script by absolute path.
  3. Requirements: Node 22+; Chrome/Chromium (auto-found on macOS/Linux — on Windows set
     `CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe`); ffmpeg optional for
     MP4/GIF. `node <skill-dir>/scripts/selftest.mjs` checks the machine.

There is **no** frontmatter-command transform (unlike `pi-blueprint`): pixelcore's
`description` names no slash command, so there is nothing to point at a Pi command.

### The Pi prompt template

`prompts/pixelcore.md` is hand-written (not vendored), the Pi entry point equivalent to the
upstream "just ask" workflow. Frontmatter sets `description` and `argument-hint: "<brief>"`;
the body tells Pi to use the `pixelcore` skill for `${@:-a pixel-art scene}` and to follow
the skill's own method end to end: take the brief apart, name the deliverable and a budget,
start a project with `new-project.mjs`, build the surfaces, the light and the motion, look at
each round with `preview.mjs` (or a browser capture), then hand over through
`round.mjs --handover`. This mirrors `harness/pi.md` in `pi-pstack` and `prompts/*.md` in
`pi-blueprint` and `pi-html-slides`.

### Manifest, license, docs

- `name: "@giljae/pi-pixelcore"`, `version: "0.0.0"`, `license: "MIT"`,
  `repository` pointing at this repo (`directory: packages/pi-pixelcore`, required for npm
  provenance), `keywords: ["pi-package", "pixel-art", "game", "webgl2", "animation",
  "sprite", "retro", "gif"]`, `publishConfig.access: "public"`,
  `files: ["skills", "prompts", "README.md", "LICENSE", "NOTICE"]`,
  `pi: { "skills": ["./skills"], "prompts": ["./prompts/*.md"] }`.
- `type: "module"` — **required**, and the inverse of the `pi-blueprint` bug. The Node
  scripts statically `import` the engine's `.js` modules
  (`scripts/preview.mjs` → `../assets/engine/gfx/shade.js`, `scripts/lib/plan.mjs` →
  `../../assets/engine/world/blockout.js`, and others). A `.js` file under
  `"type": "commonjs"` is CommonJS to Node, so those imports would fail with a syntax or
  named-export error. Under `"type": "module"` they resolve as the ESM they are. The one
  `require()` in the tree (`scripts/node-run.mjs`'s watchdog) is inside a
  `worker_threads` eval string, which defaults to CommonJS regardless, so it is unaffected.
- `LICENSE`: upstream MIT text, Copyright (c) 2026 Shikhar, hand-added at the package root
  (outside the hashed root), as in `pi-blueprint`.
- `NOTICE`: the vendored attribution block for `xikhar/pixelcore`, mirroring
  `pi-html-slides/NOTICE`.
- `README.md`: what the package is, `pi install npm:@giljae/pi-pixelcore`, the `/pixelcore`
  command, requirements (Node 22+, Chrome, ffmpeg, the Windows `CHROME=` note), the
  scratch-project workflow, a short description of the engine and the deliverables, MIT
  attribution, and "not affiliated with the author".
- Root `README.md`: add the packages-table row and the linked detail bullet. Root `NOTICE`:
  add the vendored entry and the descriptor path.
- Version starts at `0.0.0`; the first release is a `patch` changeset to `0.0.1`
  (the repo baseline convention), so `release.yml` publishes `0.0.1`.
- **Workspace registration is part of the change.** A new `packages/*` directory must be
  added to the root `package-lock.json` (run `npm install` at the root and keep the lock),
  or CI's `npm ci` fails on a stale lock. This bit `pi-blueprint`; it is a task, not an
  afterthought.

## Verification

Offline (CI, every PR):

- `npm run check` (typecheck + vitest) passes.
- `tests/pi-pixelcore-transforms.test.ts`: the descriptor maps the expected include/files and
  pins the commit; each transform inserts/rewrites once, throws when its anchor is absent or
  already present, and its `include` matches only `skills/pixelcore/SKILL.md`.
- `packages/pi-pixelcore/tests/vendor.test.ts`:
  - `checkVendor(spec)` is true (the vendored tree matches `UPSTREAM.json`).
  - `SKILL.md` exists, carries exactly one Pi note, and no longer contains
    `${CLAUDE_SKILL_DIR}`.
  - `skills/pixelcore/CHANGELOG.md` exists (the remapped `files` entry).
  - `assets/engine/pixelcore.js`, `assets/pages/{still,loop,game}.js`, all 17
    `references/*.md`, and `scripts/{new-project,preview,shot,record,round,selftest}.mjs`
    are present (the toolchain is complete).
- `npm run vendor:check` reports `pi-pixelcore: ok`.
- `npm ci` at the root exits 0 with the new package in `package-lock.json`.
- The repo-level `tests/packages.test.ts` covers the manifest, `repository`, `LICENSE`,
  `files`, and `pi` conventions automatically.

Live (manual, this machine, before the first release):

- `CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe" node
  skills/pixelcore/scripts/selftest.mjs` reports the required checks pass (WebGL2 is
  expected to fall back to SwiftShader when hardware GL is unavailable; `selftest` says so).
- From a scratch directory: `new-project.mjs` scaffolds a still, `preview.mjs` draws it
  without a browser, and `shot.mjs` / `record.mjs` capture a PNG (and a GIF/MP4 when ffmpeg
  is present). Confirm nothing is written inside `packages/pi-pixelcore`.

## What is left to the builder

- The exact wording of the Pi note beyond its first-sentence marker, and the manifest prose
  (descriptions, keywords order) — settle from the working tree while implementing.
- The exact `README.md` copy, following `packages/pi-blueprint/README.md` and
  `packages/pi-html-slides/README.md` as the templates.
- Re-resolving the pin with `npm run vendor:sync -- pi-pixelcore` at implementation time; if
  `HEAD` has moved past `d136d716`, sync to the new commit and record it in `UPSTREAM.json`.
- The live-verification budget on this machine (Chrome is present; `CHROME=` is set for the
  run; ffmpeg may or may not be, in which case the GIF/MP4 leg is a documented skip).

## My calls

Stated so they can be corrected while reading:

1. **Approach A (full mirror).** The gallery is style input, and excluding it would force a
   tree edit to fix references. Size is accepted.
2. **Vendor `CHANGELOG.md`, remapped under the skill.** `rows.mjs` and the upgrade path point
   at it; 85 KB keeps those pointers honest.
3. **`type: "module"`.** Enforced by the engine's ESM `.js` imports, not a preference.
4. **Add `/pixelcore`.** Upstream has no slash command, but every comparable package here
   ships one, and it is a four-line file.
5. **Document the Windows `CHROME=` requirement instead of patching `CHROME_PATHS`.** Keeps
   the transform count at two.
6. **No custom tool or extension.**
