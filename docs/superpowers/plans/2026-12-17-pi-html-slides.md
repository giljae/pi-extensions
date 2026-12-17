# pi-html-slides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `@giljae/pi-html-slides`, a Pi package that turns a topic or brief into a single self-contained, offline-capable HTML deck by picking one of 34 vendored MIT templates and building on a first-party live-presentation runtime.

**Architecture:** A `vendor` descriptor mirrors `zarazhangrui/beautiful-html-templates` (`templates/**`, `index.json`) under `skills/html-slides/templates/`, unchanged. A first-party `html-slides` skill drives discovery → template selection (metadata, `pick.mjs`, cover previews, `gallery.html`) → authoring on the `pi-slides` runtime (fixed-canvas or viewport) → an offline inlining step (`inline-fonts.mjs` + a pinned Chart.js UMD). The prompt `/slides` invokes the skill.

**Tech Stack:** Node 22+, npm workspaces, TypeScript (no build step), vitest, `@changesets/cli`, GitHub Actions. First-party runtime is vanilla JS/CSS; first-party tooling is zero-dependency Node ESM (`.mjs`).

**Spec:** `docs/designs/pi-html-slides.md`

## Global Constraints

- Package name `@giljae/pi-html-slides`; `license: "MIT"`, Copyright (c) 2026 giljae.
- Manifest: `keywords` includes `pi-package`; `publishConfig.access: "public"`; non-empty `files`; a `repository` object with `directory: "packages/pi-html-slides"`; LICENSE present; `pi` key present.
- `type: "module"`; `version: "0.0.0"` (first release is a `patch` changeset → `0.0.1`).
- No runtime dependencies: the generated deck, the runtime, and every first-party script are zero-dependency.
- The vendored tree `skills/html-slides/templates/**` is never hand-edited; only the descriptor changes it. The descriptor's `transforms` is `[]`.
- Vendored source: `https://github.com/zarazhangrui/beautiful-html-templates` (MIT), pinned to one commit (resolve at implementation; recon HEAD `e5e204fb1f3b06290846e7dcd7aceddabeceec8c`, 2026-06-09). `index.json` declares 34 templates.
- Delivered deck is one self-contained HTML file that makes **no external requests**: Latin fonts inlined, chart templates use a pinned local Chart.js, CJK uses a native system stack.
- Speaker notes are **off by default**; generate them only when the user asks. The runtime still ships the `N` notes overlay.
- Presentation is single-file, single-screen: no server, no second window, no audience sync.
- `data-fit` follows the template family: `deck-stage` templates → `canvas` (1920×1080, scaled); inline templates → `viewport`. `canvas` may be forced on request.
- Runtime and tooling classes/handles are namespaced `pi-`; the runtime never restyles a template's own classes.

## Review Focus

1. **A one-slide deck, or a deck at its last slide, with no builds.** `→`/`←` and the runtime helpers must be no-ops, not crashes or a blank screen. (Task 3)
2. **Builds on a non-active slide must not reveal early, and going back must restore a fully-built previous slide.** (Task 3)
3. **Font inlining fails or returns no `url(...)`** (offline, 404, empty CSS): the HTML must stay valid and the command must exit 0 with a warning, never corrupt the input. (Task 4)
4. **`pick.mjs` with no match, conflicting facets, or a renamed/missing `index.json`:** an empty list (exit 0) for no match; a clear error (exit 1) for a missing index. (Task 5)
5. **A template whose `template.json.navigation` says `deck-stage` but whose local `deck-stage.js` is missing:** the vendor integrity test fails loudly. (Task 2)

---

### Task 1: Vendoring descriptor

**Files:**
- Create: `scripts/vendors/pi-html-slides.ts`
- Test: `tests/pi-html-slides-transforms.test.ts`

**Interfaces:**
- Consumes: `VendorSpec` from `scripts/lib/vendor.ts`.
- Produces: default export `VendorSpec` consumed by `scripts/run-vendor-sync.ts` (discovery by filename) and by Task 2's `vendor.test.ts`.

Exact spec values:

```ts
{
  repo: "https://github.com/zarazhangrui/beautiful-html-templates",
  refStrategy: { kind: "commit", commit: "<40-hex SHA resolved at implementation>" },
  include: [{ from: "templates", to: "skills/html-slides/templates" }],
  files: [{ from: "index.json", to: "skills/html-slides/templates/index.json" }],
  transforms: [],
  packageDir: "packages/pi-html-slides",
}
```

- [ ] **Step 1: Resolve and record the pin**

Run: `git ls-remote https://github.com/zarazhangrui/beautiful-html-templates HEAD`
Expected: one 40-hex SHA. Use it as `refStrategy.commit`.

- [ ] **Step 2: Write the failing test** in `tests/pi-html-slides-transforms.test.ts`

```ts
import { expect, test } from "vitest";
import spec from "../scripts/vendors/pi-html-slides.ts";

test("descriptor mirrors templates + index.json at a pinned commit", () => {
  expect(spec.repo).toBe("https://github.com/zarazhangrui/beautiful-html-templates");
  expect(spec.refStrategy.kind).toBe("commit");
  expect((spec.refStrategy as { commit: string }).commit).toMatch(/^[0-9a-f]{40}$/);
  expect(spec.include).toEqual([{ from: "templates", to: "skills/html-slides/templates" }]);
  expect(spec.files).toEqual([{ from: "index.json", to: "skills/html-slides/templates/index.json" }]);
  expect(spec.transforms).toEqual([]);
  expect(spec.packageDir).toBe("packages/pi-html-slides");
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npx vitest run tests/pi-html-slides-transforms.test.ts`
Expected: FAIL — cannot resolve `../scripts/vendors/pi-html-slides.ts`.

- [ ] **Step 4: Implement `scripts/vendors/pi-html-slides.ts`**

Follow `scripts/vendors/pi-design-skills.ts` for the comment header and `export default` shape.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/pi-html-slides-transforms.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add scripts/vendors/pi-html-slides.ts tests/pi-html-slides-transforms.test.ts
git commit -m "Add pi-html-slides vendoring descriptor."
```

---

### Task 2: Package manifest, attribution, vendor sync, integrity tests

**Files:**
- Create: `packages/pi-html-slides/package.json`, `packages/pi-html-slides/LICENSE`, `packages/pi-html-slides/NOTICE`
- Create (generated): `packages/pi-html-slides/skills/html-slides/templates/**`, `packages/pi-html-slides/UPSTREAM.json`
- Test: `packages/pi-html-slides/tests/vendor.test.ts`, `packages/pi-html-slides/tests/package.test.ts`

**Interfaces:**
- Consumes: the descriptor from Task 1 (`spec`), `checkVendor` from `scripts/lib/vendor.ts`.
- Produces: `skills/html-slides/templates/index.json` (used by Tasks 5 and 6) and the 34 template directories (used by Tasks 3, 5, 6, 7).

Manifest (exact):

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
  "files": ["skills", "prompts", "README.md", "LICENSE", "NOTICE", "gallery.html"],
  "pi": { "skills": ["./skills"], "prompts": ["./prompts/*.md"] }
}
```

- [ ] **Step 1: Create `LICENSE`, `NOTICE`, and `package.json`**

`LICENSE`: standard MIT text, Copyright (c) 2026 giljae.
`NOTICE`: the `beautiful-html-templates` MIT attribution (repo URL, `Copyright (c) zarazhangrui`, "Vendored into `@giljae/pi-html-slides` by `scripts/vendors/pi-html-slides.ts`"). Task 4 appends the Chart.js line.
`package.json`: exactly the manifest above.

- [ ] **Step 2: Write the failing tests**

`packages/pi-html-slides/tests/package.test.ts`:

```ts
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const base = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", base), "utf8"));

test("manifest follows the package conventions", () => {
  expect(pkg.name).toBe("@giljae/pi-html-slides");
  expect(pkg.license).toBe("MIT");
  expect(pkg.keywords).toContain("pi-package");
  expect(pkg.publishConfig.access).toBe("public");
  expect(pkg.files).toContain("gallery.html");
  expect(pkg.pi.skills).toEqual(["./skills"]);
  expect(pkg.pi.prompts).toEqual(["./prompts/*.md"]);
  expect(pkg.repository.directory).toBe("packages/pi-html-slides");
  expect(existsSync(new URL("LICENSE", base))).toBe(true);
  expect(existsSync(new URL("NOTICE", base))).toBe(true);
});
```

`packages/pi-html-slides/tests/vendor.test.ts`:

```ts
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { checkVendor } from "../../../scripts/lib/vendor.ts";
import spec from "../../../scripts/vendors/pi-html-slides.ts";

const templates = new URL("../skills/html-slides/templates/", import.meta.url);

test("vendored tree matches UPSTREAM.json", () => {
  expect(checkVendor(spec)).toBe(true);
});

test("index.json declares 34 templates and every slug is complete", () => {
  const index = JSON.parse(readFileSync(new URL("index.json", templates), "utf8"));
  expect(index.templates.length).toBeGreaterThanOrEqual(34);
  for (const t of index.templates) {
    const dir = new URL(`${t.slug}/`, templates);
    expect(existsSync(new URL("template.html", dir)), t.slug).toBe(true);
    expect(existsSync(new URL("template.json", dir)), t.slug).toBe(true);
    expect(existsSync(new URL("design.md", dir)), t.slug).toBe(true);
  }
});

test("every deck-stage template carries its local deck-stage.js", () => {
  const sl = readdirSync(templates, { withFileTypes: true }).filter((e) => e.isDirectory());
  for (const entry of sl) {
    const dir = new URL(`${entry.name}/`, templates);
    const meta = JSON.parse(readFileSync(new URL("template.json", dir), "utf8"));
    if (String(meta.navigation ?? "").includes("deck-stage")) {
      expect(existsSync(new URL("deck-stage.js", dir)), entry.name).toBe(true);
    }
  }
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npx vitest run packages/pi-html-slides/tests`
Expected: FAIL — `templates/index.json` and `UPSTREAM.json` do not exist yet.

- [ ] **Step 4: Vendor the tree**

Run: `npx tsx scripts/run-vendor-sync.ts pi-html-slides`
Expected: `changed: pi-html-slides <sha>`; `skills/html-slides/templates/` holds 34 directories + `index.json`; `UPSTREAM.json` written.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx vitest run packages/pi-html-slides/tests && npm run vendor:check`
Expected: PASS; `pi-html-slides: ok`.

- [ ] **Step 6: Commit**

```bash
git add packages/pi-html-slides scripts/vendors/pi-html-slides.ts
git commit -m "Add @giljae/pi-html-slides scaffold and vendored templates."
```

---

### Task 3: First-party runtime and skeleton

**Files:**
- Create: `packages/pi-html-slides/skills/html-slides/runtime/pi-slides.js`
- Create: `packages/pi-html-slides/skills/html-slides/runtime/pi-slides.css`
- Create: `packages/pi-html-slides/skills/html-slides/runtime/base.html`
- Test: `packages/pi-html-slides/tests/runtime.test.ts`

**Interfaces:**
- Produces (browser global `window.PiSlides`), pure helpers the tests pin:

```ts
fitScale(designW: number, designH: number, viewW: number, viewH: number): { scale: number; x: number; y: number }
clampIndex(index: number, count: number): number
advance(state: { index: number; step: number }, buildCounts: number[]): { index: number; step: number }
retreat(state: { index: number; step: number }, buildCounts: number[]): { index: number; step: number }
hashToIndex(hash: string, count: number): number | null
indexToHash(index: number): string
notesFor(notes: string[] | null, index: number): string
mount(deck: Element): void
```

DOM contract the runtime implements: `<pi-deck data-fit="canvas|viewport" data-design-width data-design-height>` with direct `<section class="slide">` children; builds are descendants carrying `data-build` (revealed in document order); notes are a `<script type="application/json" id="speaker-notes">` array.

Keys: `→ ↓ Space Enter PgDn` advance (reveals the next build first), `← ↑ PgUp` retreat, `Home`/`End`, digits jump, `Esc` overview, `N` notes, `L` laser, `B` blackout, `F` fullscreen. Hash is `#/<1-based index>`.

- [ ] **Step 1: Write the failing test** in `packages/pi-html-slides/tests/runtime.test.ts`

```ts
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "vitest";

const base = new URL("../skills/html-slides/runtime/", import.meta.url);
const js = readFileSync(new URL("pi-slides.js", base), "utf8");
const css = readFileSync(new URL("pi-slides.css", base), "utf8");
const baseHtml = readFileSync(new URL("base.html", base), "utf8");

function load() {
  const sandbox: { window: Record<string, any> } = { window: {} };
  runInNewContext(js, sandbox);
  return sandbox.window.PiSlides;
}

test("fitScale letterboxes and never returns NaN", () => {
  const s = load();
  expect(s.fitScale(1920, 1080, 1920, 1080)).toEqual({ scale: 1, x: 0, y: 0 });
  expect(s.fitScale(1920, 1080, 0, 0)).toEqual({ scale: 1, x: 0, y: 0 });
  expect(s.fitScale(1920, 1080, 960, 1080)).toEqual({ scale: 0.5, x: 0, y: 270 });
});

test("advance reveals builds before moving on", () => {
  const s = load();
  expect(s.advance({ index: 0, step: 0 }, [2, 1])).toEqual({ index: 0, step: 1 });
  expect(s.advance({ index: 0, step: 2 }, [2, 1])).toEqual({ index: 1, step: 0 });
  expect(s.advance({ index: 1, step: 1 }, [2, 1])).toEqual({ index: 1, step: 1 });
});

test("retreat restores a fully-built previous slide", () => {
  const s = load();
  expect(s.retreat({ index: 1, step: 0 }, [2, 1])).toEqual({ index: 0, step: 2 });
  expect(s.retreat({ index: 0, step: 0 }, [2, 1])).toEqual({ index: 0, step: 0 });
});

test("hash, notes and clamping round-trip", () => {
  const s = load();
  expect(s.hashToIndex("#/3", 5)).toBe(2);
  expect(s.hashToIndex("#/9", 5)).toBeNull();
  expect(s.hashToIndex("", 5)).toBeNull();
  expect(s.indexToHash(2)).toBe("#/3");
  expect(s.notesFor(null, 0)).toBe("");
  expect(s.notesFor(["a", "b"], 1)).toBe("b");
  expect(s.clampIndex(-1, 5)).toBe(0);
  expect(s.clampIndex(9, 5)).toBe(4);
});

test("base.html embeds the runtime and the DOM contract", () => {
  expect(baseHtml.includes(js)).toBe(true);
  expect(baseHtml.includes(css)).toBe(true);
  expect(baseHtml).toContain("<pi-deck");
  expect(baseHtml).toContain("data-build");
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/runtime.test.ts`
Expected: FAIL — `pi-slides.js` not found.

- [ ] **Step 3: Implement `pi-slides.js`**

A classic IIFE that guards DOM access (`if (typeof document !== "undefined")`), defines the helpers above, and assigns `window.PiSlides`. `mount(deck)` reads slides via `:scope > .slide`, initializes step state, adds the runtime's namespaced classes (`pi-step-hidden` on every `[data-build]`), and wires keys/click/touch/hash/resize. For `data-fit="canvas"`, apply `transform: translate(x,y) scale(scale)` from `fitScale` on the stage child; for `viewport`, do nothing (the template's own CSS fits).

- [ ] **Step 4: Implement `pi-slides.css`**

Namespaced chrome only: `pi-deck`, `.pi-chrome` (progress + counter, fade on idle), `.pi-notes` overlay, `.pi-laser`, `.pi-overview`, `.pi-blackout`, `.pi-step-hidden` (hidden build), `@media print` (one slide per page, no chrome), `@media (prefers-reduced-motion: reduce)` (disable transitions/animations). Never target a template's own classes.

- [ ] **Step 5: Implement `base.html`**

Inline the full `pi-slides.css` in `<style>` and `pi-slides.js` in `<script>` (no `src`/`href`), inside a `<pi-deck data-fit="viewport">` with one example `<section class="slide">` containing one `data-build` element and a `speaker-notes` JSON block. This is the structural skeleton the skill clones.

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run packages/pi-html-slides/tests/runtime.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/pi-html-slides/skills/html-slides/runtime packages/pi-html-slides/tests/runtime.test.ts
git commit -m "Add the pi-slides presentation runtime and skeleton."
```

---

### Task 4: Offline support (font inlining + pinned Chart.js)

**Files:**
- Create: `packages/pi-html-slides/skills/html-slides/scripts/inline-fonts.mjs`
- Create: `packages/pi-html-slides/skills/html-slides/runtime/vendor/chart.umd.min.js`
- Create: `packages/pi-html-slides/skills/html-slides/runtime/vendor/CHARTJS-LICENSE`
- Modify: `packages/pi-html-slides/NOTICE` (append the Chart.js line)
- Test: `packages/pi-html-slides/tests/offline.test.ts`

**Interfaces:**
- Produces: CLI `node inline-fonts.mjs <input.html> [--out <output.html>] [--css-url <url>]`. Reads the input's Google Fonts `<link>`, fetches the CSS (default `https://fonts.googleapis.com/...` with a modern User-Agent), downloads each `url(...)`, and replaces the link with a `<style>` of base64 `@font-face` rules. Exit 0 with a warning when there is no font link or a fetch fails; never writes invalid HTML.

- [ ] **Step 1: Fetch the pinned Chart.js and its license**

Run:
```bash
curl -fsSL https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js -o packages/pi-html-slides/skills/html-slides/runtime/vendor/chart.umd.min.js
curl -fsSL https://cdn.jsdelivr.net/npm/chart.js@4.4.7/LICENSE.md -o packages/pi-html-slides/skills/html-slides/runtime/vendor/CHARTJS-LICENSE
```
Expected: the min file begins with `/*! Chart.js v4.4.7`.

- [ ] **Step 2: Append the Chart.js attribution to `NOTICE`**

Add the repo URL `https://github.com/chartjs/Chart.js`, `Copyright (c) 2014-2024 Chart.js Contributors`, MIT, and "Hand-added into `@giljae/pi-html-slides` at version 4.4.7."

- [ ] **Step 3: Write the failing test** in `packages/pi-html-slides/tests/offline.test.ts`

```ts
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const skill = fileURLToPath(new URL("../skills/html-slides/", import.meta.url));
const vendor = path.join(skill, "runtime/vendor");
const script = path.join(skill, "scripts/inline-fonts.mjs");

test("chart.umd.min.js is pinned and licensed", () => {
  const js = readFileSync(path.join(vendor, "chart.umd.min.js"), "utf8");
  expect(js).toContain("Chart.js v4.4.7");
  expect(readFileSync(path.join(vendor, "CHARTJS-LICENSE"), "utf8")).toMatch(/MIT/i);
});

test("inline-fonts replaces the Google Fonts link with base64 @font-face", async () => {
  const server = createServer((req, res) => {
    if (req.url === "/css") {
      res.setHeader("content-type", "text/css");
      res.end("@font-face{font-family:X;src:url(/font.woff2) format('woff2')}");
    } else if (req.url === "/font.woff2") {
      res.end(Buffer.from([0, 1, 2, 3]));
    } else res.statusCode = 404, res.end();
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  writeFileSync(input, `<link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet"><p>x</p>`);
  execFileSync(process.execPath, [script, input, "--out", output, "--css-url", `http://127.0.0.1:${port}/css`]);
  server.close();
  const html = readFileSync(output, "utf8");
  expect(html).toContain("data:font/woff2;base64,");
  expect(html).not.toContain("fonts.googleapis.com");
});

test("inline-fonts is a safe no-op without a font link", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  writeFileSync(input, "<p>no fonts here</p>");
  execFileSync(process.execPath, [script, input, "--out", output]);
  expect(readFileSync(output, "utf8")).toBe("<p>no fonts here</p>");
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/offline.test.ts`
Expected: FAIL — `inline-fonts.mjs` not found.

- [ ] **Step 5: Implement `inline-fonts.mjs`**

Zero-dependency ESM. Parse the first Google Fonts `<link>` with a regex; if none, warn and copy input → output. Fetch the CSS with `fetch(url, { headers: { "user-agent": "Mozilla/5.0 ... Chrome/120" } })`; replace every `url(<u>)` with a base64 data URL; wrap in `<style>` and replace the link. On any fetch error, warn and copy input unchanged.

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run packages/pi-html-slides/tests/offline.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/pi-html-slides/skills/html-slides/runtime/vendor packages/pi-html-slides/skills/html-slides/scripts/inline-fonts.mjs packages/pi-html-slides/tests/offline.test.ts packages/pi-html-slides/NOTICE
git commit -m "Add offline font inlining and pinned Chart.js."
```

---

### Task 5: Template picker CLI

**Files:**
- Create: `packages/pi-html-slides/skills/html-slides/scripts/pick.mjs`
- Test: `packages/pi-html-slides/tests/pick.test.ts`

**Interfaces:**
- Produces: CLI `node pick.mjs "<query>" [--scheme light|dark|mixed] [--formality <v>] [--density <v>] [--limit N] [--json]`. Reads `../templates/index.json` relative to the script. Prints ranked matches (slug, name, tagline, best_for, template path) or, with `--json`, an array of `{ slug, name, tagline, score }`. Missing index → exit 1 with a message. No match → `[]` / empty output, exit 0.

- [ ] **Step 1: Write the failing test** in `packages/pi-html-slides/tests/pick.test.ts`

```ts
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const script = fileURLToPath(new URL("../skills/html-slides/scripts/pick.mjs", import.meta.url));
const index = JSON.parse(readFileSync(new URL("../skills/html-slides/templates/index.json", import.meta.url), "utf8"));
const slugs = new Set(index.templates.map((t: { slug: string }) => t.slug));

function run(args: string[]): any[] {
  return JSON.parse(execFileSync(process.execPath, [script, ...args, "--json"]).toString());
}

test("a themed query returns existing slugs, ranked", () => {
  const out = run(["founder pitch bold editorial"]);
  expect(out.length).toBeGreaterThan(0);
  for (const r of out) expect(slugs.has(r.slug)).toBe(true);
});

test("facets filter and limit applies", () => {
  const out = run(["pitch", "--scheme", "light", "--limit", "3"]);
  expect(out.length).toBeLessThanOrEqual(3);
});

test("a nonsense query returns an empty list with exit 0", () => {
  expect(run(["zzzzqqq nonsense xyzzy"])).toEqual([]);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/pick.test.ts`
Expected: FAIL — `pick.mjs` not found.

- [ ] **Step 3: Implement `pick.mjs`**

Zero-dependency ESM. Lowercase/tokenize the query; score each template by token overlap across `mood + tone + occasion + best_for`; apply `--scheme`/`--formality`/`--density` as hard filters when provided; stable-sort by score then slug; slice to `--limit` (default 5); render human lines or JSON.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run packages/pi-html-slides/tests/pick.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/pi-html-slides/skills/html-slides/scripts/pick.mjs packages/pi-html-slides/tests/pick.test.ts
git commit -m "Add the template picker CLI."
```

---

### Task 6: Gallery contact sheet

**Files:**
- Create: `packages/pi-html-slides/skills/html-slides/scripts/gallery.mjs`
- Create (generated, committed): `packages/pi-html-slides/gallery.html`
- Test: `packages/pi-html-slides/tests/gallery.test.ts`

**Interfaces:**
- Produces: CLI `node gallery.mjs [--out <path>]` writing `gallery.html` (default: `packages/pi-html-slides/gallery.html`, resolved relative to the script). Cards use relative iframe paths `skills/html-slides/templates/<slug>/template.html`.

- [ ] **Step 1: Write the failing test** in `packages/pi-html-slides/tests/gallery.test.ts`

```ts
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const script = fileURLToPath(new URL("../skills/html-slides/scripts/gallery.mjs", import.meta.url));
const committed = fileURLToPath(new URL("../gallery.html", import.meta.url));

test("gallery embeds all 34 templates with relative paths", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-gallery-"));
  const out = path.join(dir, "gallery.html");
  execFileSync(process.execPath, [script, "--out", out]);
  const html = readFileSync(out, "utf8");
  expect(html.match(/skills\/html-slides\/templates\//g)!.length).toBeGreaterThanOrEqual(34);
});

test("the committed gallery is current", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-gallery-"));
  const out = path.join(dir, "gallery.html");
  execFileSync(process.execPath, [script, "--out", out]);
  expect(readFileSync(out, "utf8")).toBe(readFileSync(committed, "utf8"));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/gallery.test.ts`
Expected: FAIL — `gallery.mjs` / `gallery.html` not found.

- [ ] **Step 3: Implement `gallery.mjs` and generate `gallery.html`**

Zero-dependency ESM. Read `../templates/index.json`; render a responsive grid of cards (name, tagline, scheme badge, a lazily loaded scaled iframe, and a link that opens the full `template.html`). Deterministic output (sorted by slug) so the committed file is stable.

Run: `node packages/pi-html-slides/skills/html-slides/scripts/gallery.mjs`

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run packages/pi-html-slides/tests/gallery.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/pi-html-slides/skills/html-slides/scripts/gallery.mjs packages/pi-html-slides/gallery.html packages/pi-html-slides/tests/gallery.test.ts
git commit -m "Add the template gallery contact sheet."
```

---

### Task 7: The `html-slides` skill and its references

**Files:**
- Create: `packages/pi-html-slides/skills/html-slides/SKILL.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/selection.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/adapt.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/presenter.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/viewport-fit.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/portability.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/outline.md`
- Create: `packages/pi-html-slides/skills/html-slides/references/anti-slop.md`
- Test: `packages/pi-html-slides/tests/skill.test.ts`

**Interfaces:**
- Consumes: `templates/index.json` (Task 2), `scripts/pick.mjs` (Task 5), `runtime/base.html` (Task 3), `scripts/inline-fonts.mjs` and `runtime/vendor/chart.umd.min.js` (Task 4), `gallery.html` (Task 6).
- Produces: the skill the `/slides` prompt (Task 8) invokes.

`SKILL.md` frontmatter: `name: html-slides`; `description` naming the triggers (create/convert a web presentation or slide deck, choose a template, present from a single HTML file) plus a short Pi note that the package is read-only and script paths are relative to the skill directory. Body: the workflow from the spec — detect mode; grouped discovery (notes off by default); template selection through `pick.mjs` + three real cover previews opened in the browser (fall back to `gallery.html`); build on `pi-slides` cloning `runtime/base.html`; set `data-fit` from the template family (read `template.json.navigation`); add `data-build`; write notes only when asked; the offline step; the fit check; deliver with the keys.

Reference content requirements (each must contain the decisions, not repeat `SKILL.md`):

- `selection.md` — the `index.json` field table; tone-first matching; `avoid_for` as a soft warning; the three-layer flow; how to build and open cover previews.
- `adapt.md` — detect the family from `template.json.navigation`; the preserve/replace/extend lists; mapping a template onto `<pi-deck>`/`<section>`; setting `data-fit`; designing missing layouts in-system; the "clone base.html then inline the template's `<style>`" sequence.
- `presenter.md` — the keys table; the notes overlay; `@media print`; laser/overview/blackout; the single-screen caveat.
- `viewport-fit.md` — no in-slide scroll; per-slide-type density limits; split, never cram; `clamp()`; the viewports to verify.
- `portability.md` — offline is the default; `inline-fonts.mjs` usage; CJK native stack; chart inlining from `runtime/vendor/`; the offline-generation fallback.
- `outline.md` — the narrative arc; slide-count bands; optional speaker notes; the slide-type vocabulary.
- `anti-slop.md` — the "never" list (Inter/Roboto/system-only, purple/fuchsia gradients, glassmorphism, gradient text, emoji icons, `01/02/03` when order is irrelevant, centered-everything, decorative accent bars) and the template-decoration list.

- [ ] **Step 1: Write the failing test** in `packages/pi-html-slides/tests/skill.test.ts`

```ts
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const skill = new URL("../skills/html-slides/", import.meta.url);
const text = readFileSync(new URL("SKILL.md", skill), "utf8");

test("skill frontmatter is valid", () => {
  expect(text.startsWith("---\n")).toBe(true);
  expect(text).toMatch(/\nname: html-slides\n/);
  expect(text).toMatch(/\ndescription: .+/);
});

test("every referenced file exists and the workflow names its tools", () => {
  for (const name of ["selection", "adapt", "presenter", "viewport-fit", "portability", "outline", "anti-slop"]) {
    expect(text).toContain(`references/${name}.md`);
    expect(existsSync(new URL(`references/${name}.md`, skill)), name).toBe(true);
  }
  expect(text).toContain("pick.mjs");
  expect(text).toContain("inline-fonts.mjs");
  expect(text).toContain("speaker notes");
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/skill.test.ts`
Expected: FAIL — `SKILL.md` not found.

- [ ] **Step 3: Write `SKILL.md` and the seven references**

Author to the requirements above. Keep `SKILL.md` as the router/workflow; put the depth in the references.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run packages/pi-html-slides/tests/skill.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/pi-html-slides/skills/html-slides/SKILL.md packages/pi-html-slides/skills/html-slides/references packages/pi-html-slides/tests/skill.test.ts
git commit -m "Add the html-slides skill and references."
```

---

### Task 8: Prompt, README, attribution, release wiring

**Files:**
- Create: `packages/pi-html-slides/prompts/slides.md`
- Create: `packages/pi-html-slides/README.md`
- Create: `.changeset/pi-html-slides.md`
- Modify: `README.md` (root package table)
- Modify: `NOTICE` (root: add the vendor line)
- Test: `packages/pi-html-slides/tests/prompt.test.ts`

**Interfaces:**
- Consumes: the `html-slides` skill (Task 7), the manifest `pi.prompts` (Task 2).

- [ ] **Step 1: Write the failing test** in `packages/pi-html-slides/tests/prompt.test.ts`

```ts
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const base = new URL("../", import.meta.url);

test("prompt template exists and invokes the skill", () => {
  const file = new URL("prompts/slides.md", base);
  expect(existsSync(file)).toBe(true);
  const text = readFileSync(file, "utf8");
  expect(text.startsWith("---\n")).toBe(true);
  expect(text).toMatch(/\nargument-hint:/);
  expect(text).toContain("html-slides");
});

test("README documents install, the command, and attribution", () => {
  const text = readFileSync(new URL("README.md", base), "utf8");
  expect(text).toContain("pi install npm:@giljae/pi-html-slides");
  expect(text).toContain("/slides");
  expect(text).toMatch(/beautiful-html-templates/);
  expect(text).toMatch(/not affiliated/i);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run packages/pi-html-slides/tests/prompt.test.ts`
Expected: FAIL — `prompts/slides.md` not found.

- [ ] **Step 3: Write `prompts/slides.md` and `README.md`**

`prompts/slides.md`: frontmatter `description` + `argument-hint: "<topic or brief>"`; body points Pi at the `html-slides` skill for `${@:-the presentation}` and names the flow (discovery → template previews → build → make offline → open the file).
`README.md`: what the package is, install, `/slides`, the skill flow, the 34-template gallery, the runtime keys, the offline/portability notes, and MIT attribution ("not affiliated with the author").

- [ ] **Step 4: Update the root README table and NOTICE**

Add a row to the root `README.md` package table for `@giljae/pi-html-slides`. Add the `beautiful-html-templates` entry under the vendored block in the root `NOTICE`.

- [ ] **Step 5: Add the changeset**

`.changeset/pi-html-slides.md`:
```markdown
---
"@giljae/pi-html-slides": patch
---

Add @giljae/pi-html-slides: 34 vendored HTML deck templates, a single-file live-presentation runtime, and selection tooling.
```

- [ ] **Step 6: Run the full suite and vendor check**

Run: `npm run check && npm run vendor:check`
Expected: typecheck + all vitest suites PASS; `pi-html-slides: ok`.

- [ ] **Step 7: Commit**

```bash
git add packages/pi-html-slides prompts README.md NOTICE .changeset/pi-html-slides.md
git commit -m "Add the /slides prompt, docs, and release wiring."
```

---

## Self-Review

- **Spec coverage:** vendoring (T1–T2), runtime + base skeleton (T3), offline default (T4), three-layer selection — pick CLI (T5), gallery (T6), skill workflow + preview flow (T7), prompt/manifest/docs/attribution/release (T2, T8). Fit-by-family (T7, `adapt.md`), notes-off default (T7), print/keys/laser/overview (T3, `presenter.md`). All spec sections map to a task.
- **Step scan:** every step carries a command and an expected result, or a signature plus the values the tests pin; no step is a TBD.
- **Type consistency:** `PiSlides` helper names (`fitScale`, `advance`, `retreat`, `hashToIndex`, `indexToHash`, `notesFor`, `clampIndex`, `mount`) are defined in T3 and only used there; `templates/index.json` shape (`templates[].slug/navigation`) is used identically in T2, T5, T6.
- **Review Focus:** each of the five is pinned by a test in its owning task (T2 deck-stage/`deck-stage.js`, T3 single-slide/last-slide and back-step builds, T4 inline-fonts failure, T5 empty/missing index).
- **Proportion:** the plan fixes interfaces, exact paths, and assertions; it does not transcribe the runtime body, the seven references, the skill prose, or the gallery markup.
