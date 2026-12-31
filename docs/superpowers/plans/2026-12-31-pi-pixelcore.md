# pi-pixelcore Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `@giljae/pi-pixelcore`, a Pi package that brings `xikhar/pixelcore` to Pi — the skill, the zero-dependency WebGL2 engine, the references, all binary assets, and the Node toolchain — behind two fail-loud host transforms and a `/pixelcore` prompt template.

**Architecture:** A `vendor` descriptor mirrors the upstream `skills/pixelcore/**` tree at a pinned commit under `skills/pixelcore/`, remaps the root `CHANGELOG.md` into the skill directory, and applies two transforms to `SKILL.md` only (`pi-skill-dir`, `pi-host-note`). A hand-written prompt template and README sit beside the vendored tree. The shared vendoring core (`scripts/lib/vendor.ts`) does fetch, copy, hashing, and `UPSTREAM.json`; `vendor-sync.yml` and `release.yml` discover the package with no change.

**Tech Stack:** Node 22+, npm workspaces, TypeScript (no build step), vitest, `@changesets/cli`, GitHub Actions. Vendored content is plain ES modules (browser + Node), zero dependencies, no bundler.

**Spec:** `docs/designs/pi-pixelcore.md`

## Global Constraints

- Package name `@giljae/pi-pixelcore`; `license: "MIT"`; the vendored tree keeps upstream's MIT text, Copyright (c) 2026 Shikhar.
- `manifest`: `keywords` includes `pi-package`; `publishConfig.access: "public"`; non-empty `files`; a `repository` object with `directory: "packages/pi-pixelcore"`; `LICENSE` present; a `pi` key present (`skills` and `prompts`).
- `type: "module"` — **required**. The vendored Node scripts statically `import` the engine's `.js` modules (e.g. `scripts/preview.mjs` → `../assets/engine/gfx/shade.js`). Under `"type": "commonjs"` Node treats those `.js` files as CommonJS and the imports fail.
- `version: "0.0.0"` (first release is a `patch` changeset → `0.0.1`).
- Vendored source: `https://github.com/xikhar/pixelcore` (MIT), pinned to commit `d136d716ee02b6f2df9df9ccdcaea386108ba0e3` (upstream version `0.4.0`, 2026-12-27; no release tags).
- The vendored tree `skills/pixelcore/**` is never hand-edited; only the descriptor and its transforms change it. The descriptor's transforms are exactly `["pi-skill-dir", "pi-host-note"]`.
- No runtime or dev dependencies are added. Chrome/Chromium and ffmpeg stay external.
- Known upstream limits, carried as-is: on Windows `harness.mjs`'s `CHROME_PATHS` has no default, so `CHROME=` must be set; WebGL2 may fall back to SwiftShader on machines without hardware GL.

## Review Focus

1. **The engine's `.js` files must load as ESM from Node.** With `type: "commonjs"`, `preview.mjs`/`new-project.mjs` crash on import. Task 2's vendor test asserts `package.json.type === "module"`; Task 4 runs `preview.mjs` end to end.
2. **Windows has no default Chrome path.** `selftest.mjs` and every capture tool report "no Chrome" until `CHROME=` is set. Task 4 runs `selftest.mjs` with `CHROME=` set, and the README's requirements section names the variable.
3. **Nothing may be written inside the read-only package.** A run from a scratch directory must leave `packages/pi-pixelcore/` byte-identical. Task 4 asserts `git status --short` is clean after the smoke run.
4. **A stale root lockfile fails CI.** `npm ci` fails when `packages/pi-pixelcore` is missing from `package-lock.json`. Task 2 runs `npm ci`.
5. **The pinned commit must resolve.** If the remote no longer resolves `d136d716`, sync throws instead of silently vendoring `HEAD`. Task 2 expects the sync output to print that exact commit.

---

### Task 1: Vendoring descriptor and its unit tests

**Files:**
- Create: `scripts/vendors/pi-pixelcore.ts`
- Test: `tests/pi-pixelcore-transforms.test.ts`

**Interfaces:**
- Consumes: `Transform`, `VendorSpec` from `scripts/lib/vendor.ts`.
- Produces: default export `piPixelcore: VendorSpec`; named exports `piSkillDir: Transform` and `piHostNote: Transform`. `run-vendor-sync.ts` discovers the default export by filename.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, test } from "vitest";
import spec, { piHostNote, piSkillDir } from "../scripts/vendors/pi-pixelcore.ts";

test("descriptor mirrors the skill tree at a pinned commit", () => {
  expect(spec.repo).toBe("https://github.com/xikhar/pixelcore");
  expect(spec.refStrategy).toEqual({ kind: "commit", commit: "d136d716ee02b6f2df9df9ccdcaea386108ba0e3" });
  expect(spec.include).toEqual([{ from: "skills/pixelcore", to: "skills/pixelcore" }]);
  expect(spec.files).toEqual([{ from: "CHANGELOG.md", to: "skills/pixelcore/CHANGELOG.md" }]);
  expect(spec.packageDir).toBe("packages/pi-pixelcore");
  expect(spec.transforms.map((t) => t.name)).toEqual(["pi-skill-dir", "pi-host-note"]);
});

test("piSkillDir rewrites the Claude Code path variable once and throws when it is gone", () => {
  const doc = "---\nname: pixelcore\n---\nPaths are relative to this skill's folder (`${CLAUDE_SKILL_DIR}`), `$S` in commands.\n";
  const out = piSkillDir.apply(doc, "skills/pixelcore/SKILL.md");
  expect(out).not.toContain("CLAUDE_SKILL_DIR");
  expect(out).toContain("the directory holding `SKILL.md`");
  expect(() => piSkillDir.apply(out, "skills/pixelcore/SKILL.md")).toThrow();
});

test("piHostNote inserts once after frontmatter and throws when present", () => {
  const doc = "---\nname: pixelcore\n---\n# pixelcore\n";
  const out = piHostNote.apply(doc, "skills/pixelcore/SKILL.md");
  expect(out.match(/On Pi, invoke this skill with/g)).toHaveLength(1);
  expect(out.indexOf("On Pi, invoke this skill with")).toBeGreaterThan(out.indexOf("# pixelcore"));
  expect(() => piHostNote.apply(out, "skills/pixelcore/SKILL.md")).toThrow();
});

test("both transforms only match skills/pixelcore/SKILL.md", () => {
  expect(piSkillDir.include("skills/pixelcore/SKILL.md")).toBe(true);
  expect(piSkillDir.include("skills/pixelcore/references/light.md")).toBe(false);
  expect(piHostNote.include("skills/pixelcore/SKILL.md")).toBe(true);
  expect(piHostNote.include("skills/pixelcore/scripts/preview.mjs")).toBe(false);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/pi-pixelcore-transforms.test.ts`
Expected: FAIL — cannot resolve `../scripts/vendors/pi-pixelcore.ts`.

- [ ] **Step 3: Implement `scripts/vendors/pi-pixelcore.ts`**

Follow `scripts/vendors/pi-blueprint.ts` for the comment header, the `count`/`frontmatterEnd` helpers, and the `export default` shape. Exact values:

```ts
const SKILL_FILE = "skills/pixelcore/SKILL.md";
const DIR_ANCHOR = "${CLAUDE_SKILL_DIR}";
const DIR_REPLACEMENT = "the directory holding `SKILL.md`";
const PI_NOTE_MARKER = "On Pi, invoke this skill with";

export const piSkillDir: Transform = {
  name: "pi-skill-dir",
  include: (relPath) => relPath === SKILL_FILE,
  apply: (text) => {
    const matches = count(text, DIR_ANCHOR);
    if (matches !== 1) throw new Error(`path anchor not found or ambiguous (${matches} matches)`);
    return text.replace(DIR_ANCHOR, DIR_REPLACEMENT);
  },
};

// piHostNote: throw when text includes PI_NOTE_MARKER, else insert after frontmatterEnd(text):
//
// > On Pi, invoke this skill with `/skill:pixelcore` (or the `/pixelcore` prompt template).
// > The installed package is read-only: start a project in a scratch directory with
// > `node <skill-dir>/scripts/new-project.mjs` and run every script by absolute path. Needs Node 22+
// > and Chrome/Chromium; on Windows set `CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe`.
// > ffmpeg is optional for MP4 and GIF. Check the machine with `node <skill-dir>/scripts/selftest.mjs`.

const piPixelcore: VendorSpec = {
  repo: "https://github.com/xikhar/pixelcore",
  refStrategy: { kind: "commit", commit: "d136d716ee02b6f2df9df9ccdcaea386108ba0e3" },
  include: [{ from: "skills/pixelcore", to: "skills/pixelcore" }],
  files: [{ from: "CHANGELOG.md", to: "skills/pixelcore/CHANGELOG.md" }],
  transforms: [piSkillDir, piHostNote],
  packageDir: "packages/pi-pixelcore",
};

export default piPixelcore;
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run tests/pi-pixelcore-transforms.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add scripts/vendors/pi-pixelcore.ts tests/pi-pixelcore-transforms.test.ts
git commit -m "Add the pi-pixelcore vendoring descriptor."
```

---

### Task 2: Vendored tree, manifest, attribution, and integrity tests

**Files:**
- Create: `packages/pi-pixelcore/package.json`, `packages/pi-pixelcore/LICENSE`, `packages/pi-pixelcore/NOTICE`
- Create (generated): `packages/pi-pixelcore/skills/pixelcore/**`, `packages/pi-pixelcore/UPSTREAM.json`
- Modify: `package-lock.json`
- Test: `packages/pi-pixelcore/tests/vendor.test.ts`

**Interfaces:**
- Consumes: the descriptor from Task 1 (`spec`, `piPixelcore`) and `checkVendor` from `scripts/lib/vendor.ts`.
- Produces: the vendored tree Tasks 3 and 4 rely on (`skills/pixelcore/SKILL.md`, `skills/pixelcore/CHANGELOG.md`, `assets/**`, `scripts/**`).

- [ ] **Step 1: Write `packages/pi-pixelcore/package.json`**

```jsonc
{
  "name": "@giljae/pi-pixelcore",
  "version": "0.0.0",
  "description": "Lit, layered, living pixel art for the Pi coding agent: a zero-dependency WebGL2 engine, a pixel-art skill, and a Node toolchain, vendored from xikhar/pixelcore (MIT). Not affiliated with the author.",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/giljae/pi-extensions.git",
    "directory": "packages/pi-pixelcore"
  },
  "keywords": ["pi-package", "pixel-art", "game", "webgl2", "animation", "sprite", "retro", "gif"],
  "publishConfig": { "access": "public" },
  "type": "module",
  "files": ["skills", "prompts", "README.md", "LICENSE", "NOTICE"],
  "pi": {
    "skills": ["./skills"],
    "prompts": ["./prompts/*.md"]
  }
}
```

- [ ] **Step 2: Write `packages/pi-pixelcore/LICENSE`**

Upstream's MIT text, verbatim (`xikhar/pixelcore` `LICENSE`):

```text
MIT License

Copyright (c) 2026 Shikhar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 3: Write `packages/pi-pixelcore/NOTICE`**

```markdown
# NOTICE

`@giljae/pi-pixelcore` bundles vendored content.

## Vendored

  Pixelcore
  https://github.com/xikhar/pixelcore
  Copyright (c) 2026 Shikhar
  Licensed under the MIT License
  Vendored into `@giljae/pi-pixelcore` by `scripts/vendors/pi-pixelcore.ts`.

The vendored paths are generated by the shared vendoring tooling and recorded in
this package's `UPSTREAM.json`. Do not hand-edit them. Not affiliated with the
upstream author.
```

- [ ] **Step 4: Sync the vendored tree**

Run: `npx tsx scripts/run-vendor-sync.ts pi-pixelcore`
Expected: `changed: pi-pixelcore d136d716ee02b6f2df9df9ccdcaea386108ba0e3`. A different SHA, or an error resolving the commit, means the pin must be re-resolved (see the spec's "What is left to the builder").

- [ ] **Step 5: Verify the sync landed and is complete**

Run: `npm run vendor:check`
Expected: `pi-pixelcore: ok`.

Run: `find packages/pi-pixelcore/skills/pixelcore -type f | wc -l`
Expected: `426` (upstream's 425 skill files + the remapped `CHANGELOG.md`).

- [ ] **Step 6: Register the workspace and prove a clean install**

Run: `npm install`
Then: `git diff --stat package-lock.json` — the lockfile gains a `packages/pi-pixelcore` entry.
Then: `npm ci`
Expected: exit 0.

- [ ] **Step 7: Write the failing integrity test `packages/pi-pixelcore/tests/vendor.test.ts`**

```ts
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { checkVendor } from "../../../scripts/lib/vendor.ts";
import spec from "../../../scripts/vendors/pi-pixelcore.ts";

test("vendored tree matches UPSTREAM.json", () => {
  expect(checkVendor(spec)).toBe(true);
});

test("the manifest loads the engine's ES modules from Node", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  expect(pkg.type).toBe("module");
  expect(pkg.pi.skills).toEqual(["./skills"]);
});

test("the skill carries exactly one Pi note and no Claude Code path variable", () => {
  const text = readFileSync(new URL("../skills/pixelcore/SKILL.md", import.meta.url), "utf8");
  expect(text.match(/On Pi, invoke this skill with/g)).toHaveLength(1);
  expect(text).not.toContain("CLAUDE_SKILL_DIR");
});

test("the remapped CHANGELOG is inside the skill and references stay honest", () => {
  const dir = new URL("../skills/pixelcore/", import.meta.url);
  expect(existsSync(new URL("CHANGELOG.md", dir))).toBe(true);
  const rows = readFileSync(new URL("scripts/lib/rows.mjs", dir), "utf8");
  expect(rows).toContain("CHANGELOG.md");
});

test("the toolchain is complete", () => {
  const dir = new URL("../skills/pixelcore/", import.meta.url);
  for (const rel of [
    "assets/engine/pixelcore.js",
    "assets/pages/still.js",
    "assets/pages/loop.js",
    "assets/pages/game.js",
    "assets/starter/index.html",
    "assets/starter/main.js",
    "scripts/new-project.mjs",
    "scripts/preview.mjs",
    "scripts/shot.mjs",
    "scripts/record.mjs",
    "scripts/round.mjs",
    "scripts/selftest.mjs",
  ]) {
    expect(existsSync(new URL(rel, dir)), rel).toBe(true);
  }
  const references = readdirSync(new URL("references/", dir)).filter((n) => n.endsWith(".md"));
  expect(references.length).toBe(17);
});
```

- [ ] **Step 8: Run the test and the full suite**

Run: `npx vitest run packages/pi-pixelcore/tests/vendor.test.ts`
Expected: PASS (5 tests).
Run: `npm run check`
Expected: exit 0.

- [ ] **Step 9: Commit**

```bash
git add packages/pi-pixelcore scripts/vendors/pi-pixelcore.ts package-lock.json
git commit -m "Add the pi-pixelcore package: vendored tree, manifest, and integrity tests."
```

---

### Task 3: Pi prompt template, README, and repo wiring

**Files:**
- Create: `packages/pi-pixelcore/prompts/pixelcore.md`
- Create: `packages/pi-pixelcore/README.md`
- Create: `.changeset/pi-pixelcore-initial.md`
- Modify: `README.md` (root: packages table, linked bullet list, repository-layout tree, License list)
- Modify: `NOTICE` (root: vendored entry)

**Interfaces:**
- Consumes: the vendored tree and manifest from Task 2.
- Produces: the package's user-facing docs and the changeset that makes the first release `0.0.1`.

- [ ] **Step 1: Write `packages/pi-pixelcore/prompts/pixelcore.md`**

```markdown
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
```

- [ ] **Step 2: Write `packages/pi-pixelcore/README.md`**

Use `packages/pi-blueprint/README.md` as the shape. Required sections and the exact facts they carry:

- `# @giljae/pi-pixelcore` — one-paragraph what-it-is, linked to `xikhar/pixelcore` (MIT).
- `## Install` — `pi install npm:@giljae/pi-pixelcore`, then start a new session.
- `## Use` — `/pixelcore a 480×270 side-scrolling lumber camp at noon`, and the direct `/skill:pixelcore <brief>` form; the deliverable types (still, loop, film, game, character sheet, UI screen) and the exports (PNG, GIF, MP4, one self-contained HTML page).
- `## Requirements` — Node 22+, a browser with WebGL2 to view the work, Chrome/Chromium for the capture tools, `CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe` **on Windows** (no default path), ffmpeg optional for MP4/GIF, and `node <skill-dir>/scripts/selftest.mjs` to check the machine. State that no npm packages are installed.
- `## A scratch project` — the installed package is read-only; `node <skill-dir>/scripts/new-project.mjs <dir> --kind still` scaffolds a project, and every script runs by absolute path. Show one `preview.mjs` line.
- `## License` — MIT, Copyright (c) 2026 Shikhar; vendored by `scripts/vendors/pi-pixelcore.ts`; not affiliated with the author.

- [ ] **Step 3: Add the root `README.md` entries**

- Packages table: a row after `pi-html-slides` linking `[`@giljae/pi-pixelcore`](packages/pi-pixelcore)` and `pi install npm:@giljae/pi-pixelcore`, described as bringing `xikhar/pixelcore` to Pi — lit, layered pixel art (games, films, loops, stills) on a bundled zero-dependency WebGL2 engine. Vendored (MIT).
- Linked detail bullet list: add `packages/pi-pixelcore` with install, the `/pixelcore` command, requirements, and the vendoring model.
- Repository-layout tree: add `├── pi-pixelcore/           # @giljae/pi-pixelcore` inside the `packages/` block.
- License list: add `xikhar/pixelcore` (MIT, Copyright (c) 2026 Shikhar) in `@giljae/pi-pixelcore`.

- [ ] **Step 4: Add the root `NOTICE` entry**

Append to the vendored list, before the "The vendored paths are generated" paragraph:

```text
  Pixelcore
  https://github.com/xikhar/pixelcore
  Copyright (c) 2026 Shikhar
  Licensed under the MIT License
  Vendored into `@giljae/pi-pixelcore` by `scripts/vendors/pi-pixelcore.ts`.
```

- [ ] **Step 5: Write `.changeset/pi-pixelcore-initial.md`**

```markdown
---
"@giljae/pi-pixelcore": patch
---

Initial release: a mirror of `xikhar/pixelcore` for the Pi coding agent — the `pixelcore` skill,
its zero-dependency WebGL2 engine, the reference library, the gallery, and the Node toolchain
(new-project, preview, shot, record, round, selftest), plus a `/pixelcore` prompt template.
```

- [ ] **Step 6: Verify and commit**

Run: `npm run check`
Expected: exit 0 (the repo-level `tests/packages.test.ts` now covers the new manifest).

```bash
git add packages/pi-pixelcore/prompts packages/pi-pixelcore/README.md \
        .changeset/pi-pixelcore-initial.md README.md NOTICE
git commit -m "Document pi-pixelcore: prompt, README, repo wiring, and first changeset."
```

---

### Task 4: Live end-to-end verification on this machine

**Files:** none in the repo; a throwaway scratch directory outside it.

**Interfaces:**
- Consumes: the vendored tree from Task 2 and the pin from Task 1.
- Produces: the evidence that the port works on Pi before the first release. Record the outcome in the PR description (and, if anything fails, as a new task).

- [ ] **Step 1: Check the machine**

Run (Git Bash, from the repo root; Chrome is present at the path below on this machine):

```bash
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe" \
  node packages/pi-pixelcore/skills/pixelcore/scripts/selftest.mjs --out "$TMP/pc-selftest"
```

Expected: exit 0, the required checks pass. A `swiftshader` fallback for WebGL2 is acceptable and is reported by the tool. If it reports "no Chrome", the `CHROME` path is wrong — fix the path, not the tree.

- [ ] **Step 2: Scaffold and draw without a browser (proves `type: "module"`)**

```bash
mkdir -p "$TMP/pc-smoke" && cd "$TMP/pc-smoke"
S=/c/workspaces/pi-extensions/packages/pi-pixelcore/skills/pixelcore
node "$S/scripts/new-project.mjs" demo --kind still
node "$S/scripts/preview.mjs" demo/main.js --out look.png
```

Expected: `look.png` exists and is non-empty. This is the leg that fails if the manifest is `commonjs`.

- [ ] **Step 3: Capture with Chrome**

```bash
cd "$TMP/pc-smoke"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe" \
  node "$S/scripts/shot.mjs" demo/main.js --out shot.png
```

Expected: `shot.png` exists and is the declared viewport size. If `ffmpeg` is absent, `record.mjs` (GIF/MP4) is an expected skip — note it; the PNG leg is the required one.

- [ ] **Step 4: Prove the package was not written to**

Run: `cd /c/workspaces/pi-extensions && git status --short`
Expected: clean (no modifications under `packages/pi-pixelcore/`).

- [ ] **Step 5: Report**

Post the selftest summary, the `look.png`/`shot.png` sizes, and the `ffmpeg` result as the PR's verification note. No commit results from this task unless a defect is found — a defect becomes a new task, fixed test-first.

---

## After the plan: the human-only release steps

Not part of the code tasks, and required before the Version Packages PR merges (documented in the root `README.md`, "Adding a package"):

1. Bootstrap the name from an authenticated machine: `cd packages/pi-pixelcore && npm version 0.0.1-stage --no-git-tag-version && npm publish --access public --tag stage`, then `git checkout -- package-lock.json packages/pi-pixelcore/package.json`.
2. `npm trust github @giljae/pi-pixelcore --repo giljae/pi-extensions --file release.yml --allow-publish`, then `npm dist-tag rm @giljae/pi-pixelcore stage`.
3. Merge the Version Packages PR; `release.yml` publishes `0.0.1` by OIDC.
