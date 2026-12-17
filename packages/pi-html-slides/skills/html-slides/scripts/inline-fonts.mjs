#!/usr/bin/env node
/**
 * inline-fonts — make a generated deck offline.
 *
 * Reads an HTML file, finds its Google Fonts `<link>`, fetches the served CSS,
 * downloads each font file, and replaces the link with a `<style>` of base64
 * `@font-face` rules. Zero dependency. It never corrupts the input: on any
 * failure it copies the input to the output and exits 0 with a warning.
 *
 * Usage: node inline-fonts.mjs <input.html> [--out <output.html>] [--css-url <url>]
 *
 * `--css-url` overrides the URL fetched (tests point it at a local server);
 * the link is still the element that gets replaced. Output defaults to the input.
 */
import { readFileSync, writeFileSync } from "node:fs";

const GOOGLE = /fonts\.googleapis\.com|fonts\.gstatic\.com/i;
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") args.out = argv[++i];
    else if (a === "--css-url") args.cssUrl = argv[++i];
    else args._.push(a);
  }
  return args;
}

function warn(message) {
  process.stderr.write(`inline-fonts: ${message}\n`);
}

/** The first font `<link>` that is a stylesheet (not a preconnect), or null. */
function findFontLink(html) {
  const linkRe = /<link\b[^>]*>/gi;
  let match;
  while ((match = linkRe.exec(html))) {
    const tag = match[0];
    const href = /href\s*=\s*["']([^"']+)["']/i.exec(tag);
    if (!href || !GOOGLE.test(href[1])) continue;
    const rel = /rel\s*=\s*["']([^"']*)["']/i.exec(tag);
    const relValue = rel ? rel[1].toLowerCase() : "";
    // Skip preconnect/dns-prefetch/preload hints; those point at the host, not the CSS.
    const isStylesheet = relValue.split(/\s+/).includes("stylesheet") || /\/css/i.test(href[1]);
    if (isStylesheet) return { tag, href: href[1] };
  }
  return null;
}

/** Replace every `url(...)` in `css` with a base64 data URL resolved against `baseUrl`. */
async function inlineUrls(css, baseUrl) {
  const matches = [...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)];
  let out = css;
  for (const match of matches) {
    const raw = match[2];
    if (raw.startsWith("data:")) continue;
    const absolute = new URL(raw, baseUrl).href;
    const res = await fetch(absolute);
    if (!res.ok) throw new Error(`${absolute} → HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    out = out.split(match[0]).join(`url(data:font/woff2;base64,${buf.toString("base64")})`);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const input = args._[0];
if (!input) {
  warn("usage: inline-fonts.mjs <input.html> [--out <output.html>] [--css-url <url>]");
  process.exit(2);
}
const output = args.out || input;
const html = readFileSync(input, "utf8");

const link = findFontLink(html);
if (!link) {
  warn("no Google Fonts <link> found; copied input unchanged");
  writeFileSync(output, html);
  process.exit(0);
}

const cssUrl = args.cssUrl || link.href;
let cssText;
try {
  const res = await fetch(cssUrl, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cssText = await res.text();
} catch (error) {
  warn(`could not fetch ${cssUrl} (${error.message}); copied input unchanged`);
  writeFileSync(output, html);
  process.exit(0);
}

let inlined;
try {
  inlined = await inlineUrls(cssText, cssUrl);
} catch (error) {
  warn(`could not download a font (${error.message}); copied input unchanged`);
  writeFileSync(output, html);
  process.exit(0);
}

if (!/data:font\//.test(inlined)) {
  warn("the font CSS had no inlinable urls; copied input unchanged");
  writeFileSync(output, html);
  process.exit(0);
}

writeFileSync(
  output,
  html
    .replace(link.tag, `<style>\n${inlined}\n</style>`)
    // Drop the now-useless Google preconnect hints so the deck makes no external contact.
    .replace(/<link\b[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>\s*/gi, ""),
);
warn(`inlined fonts into ${output}`);
