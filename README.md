# pi-extensions

A small monorepo of [Pi coding agent](https://pi.dev) packages, published
independently under the `@giljae` npm scope and listed in the
[Pi package gallery](https://pi.dev/packages).

Each package does one thing well, installs on its own, and keeps its source of
truth close — so you can read it, trust it, and remove it without dragging a
framework along.

## What is this?

[Pi](https://pi.dev) is a terminal-first coding agent that you extend with
*packages*. A package can ship skills, prompt templates, themes, and **custom
tools** — small TypeScript extensions that add new capabilities to the agent.
Pi deliberately ships without some batteries (no built-in subagents, no plan
mode); packages are how you add the ones you want.

This repo collects a few of those packages. They are written for everyday use,
kept small on purpose, and published one by one. If you only want one, install
only that one.

## Packages

| Package | What it does | Install |
| --- | --- | --- |
| [`@giljae/pi-egm`](packages/pi-egm) | Brings the [Elephant-Goldfish Model](https://egm.dev) spec-driven workflow to Pi: an elephant drafts the spec, fresh zero-context **read-only** Goldfish reviewers stress-test it, and you approve the trade-offs. No subagent extension required. | `pi install npm:@giljae/pi-egm` |
| [`@giljae/pi-postgres-skills`](packages/pi-postgres-skills) | Brings Microsoft's [`postgres-skills`](https://github.com/microsoft/postgres-skills) to Pi — PostgreSQL best practices, Apache AGE graph workflows, and Oracle migration — and registers the bundled PostgreSQL MCP server. Vendored (MIT). | `pi install npm:@giljae/pi-postgres-skills` |
| [`@giljae/pi-design-skills`](packages/pi-design-skills) | Brings [Emil Kowalski's](https://emilkowal.ski) [`skills`](https://github.com/emilkowalski/skills) to Pi — UI, motion, and interaction design craft that catches the mistakes agents make. Vendored (MIT). | `pi install npm:@giljae/pi-design-skills` |
| [`@giljae/pi-ui-ux-pro-max`](packages/pi-ui-ux-pro-max) | Brings [Next Level Builder's](https://github.com/nextlevelbuilder) [`ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) to Pi — searchable palettes, UX guidelines, stack notes, and design-system generation (Python CLI + local CSV data). Vendored (MIT). | `pi install npm:@giljae/pi-ui-ux-pro-max` |
| [`@giljae/pi-pstack`](packages/pi-pstack) | Brings [Lauren Tan's](https://x.com/poteto) [`pstack`](https://github.com/cursor/plugins/tree/main/pstack) to Pi — the `poteto-mode` router, 24 engineering principles, and 34 workflow skills, with a Pi harness adapter that maps the Cursor surface. Vendored (MIT). | `pi install npm:@giljae/pi-pstack` |
| [`@giljae/pi-blueprint`](packages/pi-blueprint) | Brings [intincrab's](https://github.com/intincrab) [`blueprint`](https://github.com/intincrab/blueprint) to Pi — animated patent-sheet explainers: parts drawn in one at a time, numbered with leader lines and one plain caption per step, exported as GIF/MP4/PNG. Vendored (MIT). | `pi install npm:@giljae/pi-blueprint` |
| [`@giljae/pi-startup-factory`](packages/pi-startup-factory) | Runs an honest startup validation pipeline on Pi — parallel market research, a GO/PIVOT/NO GO verdict, a 30 day plan, a review, and a build plan, with founder gates. A content pack over `pi-subagents` and `pi-web-access`; original work. | `pi install npm:@giljae/pi-startup-factory` |
| [`@giljae/pi-html-slides`](packages/pi-html-slides) | Turns a topic or brief into a single-file HTML deck you open and present from disk — 34 MIT templates vendored from `beautiful-html-templates`, a live-presentation runtime (builds, notes, laser, overview, print), an easy three-layer template picker, and offline fonts and charts. Vendored templates; original runtime and skill. | `pi install npm:@giljae/pi-html-slides` |
| [`@giljae/pi-pixelcore`](packages/pi-pixelcore) | Brings [`xikhar/pixelcore`](https://github.com/xikhar/pixelcore) to Pi — lit, layered, living pixel art: stills, seamless loops, films, games, character sheets and UI screens built on a bundled zero-dependency WebGL2 engine with computed 2D light, plus Node tools to plan, preview, capture and record to PNG/GIF/MP4. Vendored (MIT). | `pi install npm:@giljae/pi-pixelcore` |

More packages land here over time. Each has its own README with the full
details — start there:

- [`packages/pi-egm`](packages/pi-egm) — install, quick start, the skills,
  configuration, and the vendoring/sync model.
- [`packages/pi-postgres-skills`](packages/pi-postgres-skills) — install, the
  database connection setup, the bundled MCP server, and the vendoring model.
- [`packages/pi-design-skills`](packages/pi-design-skills) — install, the
  skills, and the vendoring model.
- [`packages/pi-ui-ux-pro-max`](packages/pi-ui-ux-pro-max) — install, the
  skill, Python search CLI, and the vendoring model.
- [`packages/pi-pstack`](packages/pi-pstack) — install, the skills, the Pi
  harness adapter, and the vendoring model.
- [`packages/pi-blueprint`](packages/pi-blueprint) — install, the
  `/blueprint` command, the Playwright scratch-dir setup, the exports, and the
  vendoring model.
- [`packages/pi-startup-factory`](packages/pi-startup-factory) — install, the
  required companions, the pipeline and gates, the agents, and the run layout.
- [`packages/pi-html-slides`](packages/pi-html-slides) — install, the `/slides`
  command, the 34-template image gallery, the presenting keys, offline fonts and
  charts, and the vendoring model.
- [`packages/pi-pixelcore`](packages/pi-pixelcore) — install, the `/pixelcore`
  command, the requirements (Node 22+, Chrome, the Windows `CHROME=` note,
  optional ffmpeg), the scratch-project workflow, and the vendoring model.

## Install a package

Install one package:

```bash
pi install npm:@giljae/pi-egm
```

Then start a new session. To try a package from a checkout without adding it to
your settings:

```bash
pi -e ./packages/pi-egm
```

Pi identifies each package by its npm name, and the gallery lists every
`pi-package` in the scope separately, so you can pick exactly what you need.

## Repository layout

```text
pi-extensions/
├── packages/            # one directory per published package
│   ├── pi-egm/          # @giljae/pi-egm
│   ├── pi-postgres-skills/   # @giljae/pi-postgres-skills
│   ├── pi-design-skills/     # @giljae/pi-design-skills
│   ├── pi-ui-ux-pro-max/     # @giljae/pi-ui-ux-pro-max
│   ├── pi-pstack/            # @giljae/pi-pstack
│   ├── pi-blueprint/         # @giljae/pi-blueprint
│   ├── pi-startup-factory/   # @giljae/pi-startup-factory
│   ├── pi-html-slides/       # @giljae/pi-html-slides
│   └── pi-pixelcore/         # @giljae/pi-pixelcore
├── scripts/             # repo tooling: the shared vendoring core and its CLI
│   └── vendors/         # one descriptor per vendored package
├── tests/               # repo-level tests (scaffold, workflows, sync tooling)
└── .github/workflows/   # CI and any scheduled maintenance workflows
```

Packages follow one shape: a `package.json` with a `pi` manifest and the
`pi-package` keyword, raw TypeScript (no build step), and tests beside the code.
Library packages with no Pi entry point say so in their README.

## Development

```bash
npm install
npm run check                                                # typecheck + tests
```

Some packages vendor upstream content. Each vendored package ships one
descriptor at `scripts/vendors/<pkg>.ts`; the shared core fetches a pinned ref,
copies an allowlisted subset, applies fail-loud transforms, and records
per-file hashes in `UPSTREAM.json`.

```bash
npm run vendor:check                                    # verify every vendored tree, no network
npx tsx scripts/run-vendor-sync.ts --all --latest       # refresh all vendored trees
npx tsx scripts/run-vendor-sync.ts pi-egm --ref v0.1.1  # refresh one tree at a pinned ref
```

Vendored paths are generated — never hand-edit them; the integrity test will
fail. The scheduled `vendor-sync` workflow opens a pull request when an upstream
moves. See [NOTICE](NOTICE) for the upstream attribution.

Releases use [changesets](https://github.com/changesets/changesets); each
package carries its own version. On merge to `main`, the `release` workflow
opens a Version Packages pull request and, when that merges, publishes to npm;
the `pi-package` keyword lists each package on the Pi gallery.

## Adding a package

1. Create `packages/<name>/` with a `package.json`: a unique name, the
   `pi-package` keyword, `publishConfig.access: "public"`, a minimal `files`
   list, a `pi` manifest when it ships skills or extensions, a `LICENSE`, and a
   `repository` object (npm provenance requires it).
2. If it vendors an upstream, add a descriptor at `scripts/vendors/<name>.ts`
   (a default `VendorSpec` export). `run-vendor-sync.ts` and `vendor-sync.yml`
   discover it automatically — no shared script or workflow change.
3. Run `npm install` to add the workspace to `package-lock.json` (CI runs
   `npm ci`, which fails on a stale lock), then `npm run vendor:check` and
   `npm run check` for the full suite.
4. Bootstrap the new package name before its first release. npm only accepts a
   trusted publisher for a package that already exists, and it rejects any
   version whose core is `0.0.0`, so publish a `0.0.1-stage` placeholder once
   from an authenticated machine, then configure the publisher:

   ```bash
   cd packages/<name>
   npm version 0.0.1-stage --no-git-tag-version
   npm publish --access public --tag stage
   cd ../..
   git checkout -- package-lock.json packages/<name>/package.json
   npm trust github @giljae/<name> --repo giljae/pi-extensions \
     --file release.yml --allow-publish
   ```

   The placeholder is a prerelease, so it sorts below the real `0.0.1` and does
   not occupy it; remove its tag afterwards with
   `npm dist-tag rm @giljae/<name> stage`. A newly created publisher must
   complete its first publish within two days, so run this immediately before
   merging the Version Packages pull request.
5. Open a pull request. CI covers the manifest, license, and shared-code
   conventions for every package under `packages/*`.

## License

Apache-2.0 for this repository. Vendored portions keep their upstream license:
[`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model)
(Apache-2.0, Copyright Google LLC) in `@giljae/pi-egm`,
[`microsoft/postgres-skills`](https://github.com/microsoft/postgres-skills)
(MIT, Copyright (c) 2025 Microsoft Corporation) in `@giljae/pi-postgres-skills`,
and [`emilkowalski/skills`](https://github.com/emilkowalski/skills) (MIT,
Copyright (c) 2026 Emil Kowalski) in `@giljae/pi-design-skills`, and
[`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
(MIT, Copyright (c) 2024 Next Level Builder) in `@giljae/pi-ui-ux-pro-max`, and
[`cursor/plugins` `pstack`](https://github.com/cursor/plugins/tree/main/pstack)
(MIT, Copyright (c) 2026 Lauren Tan) in `@giljae/pi-pstack`, and
[`intincrab/blueprint`](https://github.com/intincrab/blueprint) (MIT, Copyright
(c) 2026 Ajay Chauhan) in `@giljae/pi-blueprint`, and
[`xikhar/pixelcore`](https://github.com/xikhar/pixelcore) (MIT, Copyright (c)
2026 Shikhar) in `@giljae/pi-pixelcore`. `@giljae/pi-startup-factory`
is original work, not vendored; its pipeline shape is inspired by
[`tiagoapolo/startup-factory`](https://github.com/tiagoapolo/startup-factory),
which is unlicensed and contributes no code or text. See [NOTICE](NOTICE).

**Not an officially supported Google or Microsoft product, and not affiliated
with the upstream authors.**
