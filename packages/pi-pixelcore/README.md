# @giljae/pi-pixelcore

Lit, layered, living pixel art for the [Pi coding agent](https://pi.dev), from
[`xikhar/pixelcore`](https://github.com/xikhar/pixelcore) (MIT).

Say what you want — in words, or with a photo, a painting, a sketch, or a screenshot of your
own game — and Pi plans it, builds it on the bundled WebGL2 engine, looks at it, improves it
round by round, and hands over a page, a PNG, an MP4, or a GIF. Nothing is a sprite sheet:
every frame is composed from depth planes, surfaces with a shape, a form and a material, and
motion, and the light is computed rather than painted in.

Everything runs on Node and Chrome with **no npm dependencies**: nothing is installed into the
project, there is no bundler and no CDN.

## Install

```bash
pi install npm:@giljae/pi-pixelcore
```

Start a new Pi session. You get the `pixelcore` skill and the `/pixelcore` prompt template.

## Quick start

The installed package is **read-only**, so the work happens in its own folder. Point `S` at the
installed skill directory (the folder that holds `SKILL.md`):

```bash
S=~/.pi/agent/npm/node_modules/@giljae/pi-pixelcore/skills/pixelcore   # adjust to your Pi's path

# 0. can this machine run the tooling? (Node, PNG codec, Chrome, WebGL2, input, ffmpeg)
node "$S/scripts/selftest.mjs"

# 1. start a project — the starter page, the engine, and DECISIONS.md
node "$S/scripts/new-project.mjs" ~/art/lumber-camp --kind still --size 480x270
cd ~/art/lumber-camp

# 2. look at a frame with no browser and no GPU (about a second)
node "$S/scripts/preview.mjs" main.js --out look.png

# 3. capture the real thing in Chrome
node "$S/scripts/shot.mjs" index.html --out shot.png

# 4. a four-second clip as MP4 (and the same as a GIF) — ffmpeg is optional
node "$S/scripts/record.mjs" index.html --out clip.mp4 --seconds 4
```

Every script runs by absolute path and reproduces itself: two runs of the same page give the
same bytes. `new-project.mjs` prints the port it picked for the folder; if you serve it
yourself, `export PX_PORT=<that port>`. `shot.mjs` and `record.mjs` start their own server for
the current folder when nothing is listening there.

## Use

```
/pixelcore a 480×270 side-scrolling lumber camp at noon, hard shadows, one character
/pixelcore a 6-second seamless loop of a cable-car station at dusk, as MP4 and GIF
/pixelcore a 270×480 poster of a quarry lift in fog at night, lit by its work lamps
/pixelcore a fox-like wanderer: front, three-quarter, side and back views, idle and walk GIFs
/pixelcore a menu screen for a salt-mine game, two buttons, a lit title
```

`/pixelcore <brief>` is a prompt template that hands the brief to the `pixelcore` skill. You
can also force the skill directly: `/skill:pixelcore a pond seen from above, you are a frog`.

The skill starts a budget clock, names the deliverable, shows the plan as a first lit frame,
and builds the surfaces, the light and the motion from there. It looks at the frame after
every change, captures once, and hands over through `scripts/round.mjs --handover` with what
is still open.

## What you can ask for

| deliverable | `--kind` | what it is |
|---|---|---|
| still, poster | `still` | one lit frame at any size |
| seamless loop | `loop` | a clip that joins without a seam, as MP4/GIF |
| film | `film` | a scene on a clock: camera, cues, sound |
| game, toy | `game` (`--view above`) | a playable page with input, a camera, and a HUD |
| character, sheet | `character` | views and animations of one figure |
| UI screen | `ui` | a menu, a HUD, or a title screen |

`poster` means `still`, `sheet` means `character`, `toy` means `game`. Sizes are `WxH` at any
value, or a preset: `16:9` 640×360, `16:9-small` 480×270, `16:9-tiny` 320×180, `4:3` 480×360,
`1:1` 360×360, `9:16` 360×640, `21:9` 840×360.

## How a frame is built

A frame is a stack of **planes**; a plane holds **surfaces**; a surface is a **shape** (which
px), a **form** (which way each px faces) and a **material** (what it is made of, how it
answers light). **Light operators** run over the stack and read bytes, never what a thing is,
and **motion operators** move shapes over time. Think in these six families and any subject
can be built, also one nobody has a noun for.

## Requirements

| need | notes |
|---|---|
| Node 22+ | global `WebSocket` is used by the capture tools. No packages, no bundler. |
| Chrome or Chromium | for `shot.mjs`, `record.mjs`, `round.mjs`, `selftest.mjs`. Found automatically on macOS and Linux; **on Windows set `CHROME`** (below). |
| A WebGL2 browser | to watch the work yourself. The tools work headless. |
| ffmpeg *(optional)* | `record.mjs` uses it for MP4 and GIF, from `PATH` or the usual install folders. Without it, `record` writes a PNG sequence. |
| An image-capable model | the round checks read rendered PNGs. Without one the skill still builds and exports; the checks are its own scripts, not a hard requirement. |

### Windows

`CHROME_PATHS` has no Windows entry, so pass the path yourself — for Git Bash:

```bash
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node "$S/scripts/shot.mjs" index.html --out shot.png
```

PowerShell:

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node "$S/scripts/shot.mjs" index.html --out shot.png
```

## The scripts

| script | what it does |
|---|---|
| `selftest.mjs` | checks this machine: Node, PNG codec, Chrome found and launched, WebGL2 + float render targets, real key/mouse input, non-blank screenshots, rAF rate, the page contract, ffmpeg. |
| `new-project.mjs` | copies the engine and a first page for the deliverable into a folder and sets the internal resolution. |
| `preview.mjs` | a frame as a PNG with **no browser and no GPU** (the page runs in Node, shaders translated to JS). Fast: use it while Chrome is busy or blocked. |
| `shot.mjs` | settled PNG capture(s) of a page in Chrome, through the page contract. Views, crops, variants, `--probe` on a px, `--swatch` on a plane, `--perf` on a frame. |
| `record.mjs` | deterministic frame-stepped capture to MP4 / GIF / PNG sequence, with a contact sheet and a verdict line. |
| `round.mjs` | one look round in one command: shoot the frame and its debug views, build a sheet with 4× crops, read the budget clock, print the next step, and gate the hand-over (`--handover`). |
| `look.mjs` | framing-independent style metrics of a frame, judged against bands from your own reference images (or generic pixel-style bands). |
| `ref.mjs` | the reading for a deliverable (`--route <kind>`), a section of a reference file, the engine's own API comments (`api`), the ready numbers (`rows`), the light fields (`env`), or a search (`--find <words>`). |

The rest of the toolchain, reached mostly by the skill itself: `tone.mjs` (which colour to
paint so a wanted colour shows), `node-run.mjs` (run a page in Node, time the bake, step the
game), `serve.mjs` (static server, zero dependencies), `build-single.mjs` (inline a project
into one self-contained HTML file that also works from `file://`), `harness.mjs` (headless
Chrome driver over the DevTools Protocol), `refkit.mjs` (reference-art analysis), `rigid.mjs`
(is background light rigid?).

## A scratch project

`new-project.mjs` writes into a new folder:

```
lumber-camp/
  index.html      the page Chrome loads
  main.js         the module it loads — the one you edit
  engine/         the project's own copy of the engine
  rows/           ready numbers a page can read (ref.mjs rows)
  DECISIONS.md    the one-page decisions template
  plan.json       for a page that reads a plan: the frame, one grey mass, at --size
  .t0             the budget clock, written by round.mjs --start
  shots/          written by the tools: rounds/rNN/ (final.png, the debug views,
                  sheet.png, regions.png), LOG.md, contact sheets
```

The usual loop inside that folder:

```bash
node "$S/scripts/round.mjs" --start --kind still   # once: start the budget clock, print the route
node "$S/scripts/round.mjs"                        # one round (url defaults to index.html)
node "$S/scripts/round.mjs" --note "…" "…" "…"     # the three biggest differences, biggest first
node "$S/scripts/round.mjs" --clock                # just the clock and the next step
node "$S/scripts/round.mjs" --look                 # the look list and the state of every item
node "$S/scripts/round.mjs" --handover             # the one way to hand over; refuses while work is open
node "$S/scripts/look.mjs" shots/rounds/r01/final.png --ref reference.png   # style metrics vs your reference
node "$S/scripts/record.mjs" index.html --out clip.mp4 --seconds 4 --dry-estimate   # time the capture first
node "$S/scripts/build-single.mjs" index.html --out dist/lumber-camp.html   # one self-contained file
```

`--kind` also takes `--example chime|pressing|tipping` for a worked example, and `--team
lead,far,mid` to start one loop from several builders. A later call with `--force` and a
longer team adds builders without losing what is under `scene/`.

## Troubleshooting

| symptom | what to do |
|---|---|
| `CHROME` not found / Chrome never launches | set `CHROME` to the executable (see Windows above); run `selftest.mjs` to see what it looked for. |
| a capture hangs, or reports the page busy for 30 s | the hardware GL path can stall on some drivers. Try `--gpu swiftshader` (software) on `shot.mjs` / `record.mjs`; `selftest.mjs --gpu swiftshader` checks that path. |
| no MP4 or GIF, only frames | ffmpeg is missing. Install it, set `PX_FFMPEG=/path/to/ffmpeg`, or accept `<out>.frames/`. `PX_NO_FFMPEG=1` hides it on purpose. |
| `EADDRINUSE`, or the capture shows the wrong port | the folder's port was taken, or `PX_PORT` points elsewhere. Export the port `new-project.mjs` printed, or `PX_BASE=http://localhost:<port>` for a foreign server. |
| `WebGL2 unavailable` | run `selftest.mjs`; it says whether hardware GL is there and whether software rendering works. Pixelcore needs WebGL2 either way. |
| `shot.mjs --strict` exits 3 | the page logged a console error, threw, had a failed request, or raised a GL error. The printed line counts each. |
| `preview.mjs` exits 1 | the page threw or has no layers. 137 means it was still busy after `--timeout`; raise the timeout or use `--full` knowingly. |
| the round checks say nothing about the image | they read PNGs; the session's model needs image input. |

## Provenance and license

The `skills/` tree and `UPSTREAM.json` are generated by the repository's vendoring tooling
from `xikhar/pixelcore` at a pinned commit, with two fail-loud transforms. Never hand-edit the
vendored tree — change the descriptor in `scripts/vendors/pi-pixelcore.ts` and re-run the sync.

MIT, Copyright (c) 2026 Shikhar; see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
Not affiliated with or endorsed by the author.
