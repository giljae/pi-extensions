#!/usr/bin/env node
/**
 * gallery — build the one-page contact sheet of every vendored template.
 *
 * Reads `templates/index.json` relative to this script and writes a
 * deterministic `gallery.html` (default: the package root, three levels up).
 * Cards use relative iframe paths, so the file opens straight from the
 * read-only install directory. Deterministic output keeps the committed file
 * current under test.
 *
 * Usage: node gallery.mjs [--out <path>]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const defaultOut = join(here, "..", "..", "..", "gallery.html");

function parseArgs(argv) {
  let out = defaultOut;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out") out = argv[++i];
  }
  return { out };
}

function escape(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const { out } = parseArgs(process.argv.slice(2));
const index = JSON.parse(readFileSync(join(here, "..", "templates", "index.json"), "utf8"));
const templates = [...index.templates].sort((a, b) => a.slug.localeCompare(b.slug));

const cards = templates
  .map((t) => {
    const src = `skills/html-slides/templates/${t.slug}/template.html`;
    return `      <a class="card" href="${escape(src)}" target="_blank" rel="noopener">
        <span class="frame"><iframe src="${escape(src)}" loading="lazy" scrolling="no" tabindex="-1" title="${escape(t.name)}"></iframe></span>
        <span class="meta">
          <span class="name">${escape(t.name)}<span class="scheme">${escape(t.scheme)}</span></span>
          <span class="tagline">${escape(t.tagline)}</span>
        </span>
      </a>`;
  })
  .join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>pi-html-slides — ${templates.length} templates</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #0b0b0d; color: #f2f2f4; font: 400 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  header { padding: 28px 32px 8px; }
  h1 { margin: 0 0 4px; font-size: 22px; letter-spacing: -0.01em; }
  header p { margin: 0; color: #a9a9b4; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 22px; padding: 24px 32px 48px; }
  .card { display: block; color: inherit; text-decoration: none; }
  .frame { display: block; position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 12px; background: #16161a; outline: 1px solid #2a2a31; }
  .frame iframe { position: absolute; top: 0; left: 0; width: 1920px; height: 1080px; border: 0; transform-origin: top left; pointer-events: none; }
  .meta { display: block; padding: 10px 2px 0; }
  .name { display: flex; align-items: baseline; gap: 8px; font-weight: 600; }
  .scheme { font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.1em; color: #8b8b96; }
  .tagline { display: block; color: #a9a9b4; font-size: 13px; }
  .card:hover .frame { outline-color: #6c8cff; }
</style>
</head>
<body>
<header>
  <h1>pi-html-slides</h1>
  <p>${templates.length} templates. Click a card to open the full deck. Present with &rarr;, Esc (overview), N (notes), F (fullscreen), L (laser), B (blackout).</p>
</header>
<div class="grid">
${cards}
</div>
<script>
  function fit() {
    document.querySelectorAll(".frame").forEach(function (frame) {
      var iframe = frame.querySelector("iframe");
      if (iframe) iframe.style.transform = "scale(" + frame.clientWidth / 1920 + ")";
    });
  }
  addEventListener("load", fit);
  addEventListener("resize", fit);
  fit();
</script>
</body>
</html>
`;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
process.stderr.write(`gallery: wrote ${out} (${templates.length} templates)\n`);
