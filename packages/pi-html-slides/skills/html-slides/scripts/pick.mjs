#!/usr/bin/env node
/**
 * pick — rank the vendored templates against a query.
 *
 * Reads `templates/index.json` relative to this script (read-only safe), scores
 * each template by token overlap over its tone words, and prints the top matches.
 * Facets filter; a query with no match prints an empty list and exits 0. A missing
 * index is a real error (exit 1).
 *
 * Usage: node pick.mjs "<query>" [--scheme light|dark|mixed] [--formality <v>]
 *        [--density <v>] [--limit N] [--json]
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const indexPath = join(here, "..", "templates", "index.json");

function parseArgs(argv) {
  const args = { query: [], limit: 5, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--scheme") args.scheme = argv[++i];
    else if (a === "--formality") args.formality = argv[++i];
    else if (a === "--density") args.density = argv[++i];
    else if (a === "--limit") args.limit = parseInt(argv[++i], 10);
    else if (a === "--json") args.json = true;
    else args.query.push(a);
  }
  return args;
}

function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
}

function scoreTemplate(template, tokens) {
  // Weight the fields that describe feel most heavily; best_for is prose.
  const haystack = [
    ...template.mood,
    ...template.mood,
    ...template.tone,
    ...template.tone,
    ...template.occasion,
    template.best_for,
  ]
    .join(" ")
    .toLowerCase();
  let score = 0;
  for (const token of tokens) if (haystack.includes(token)) score += 1;
  return score;
}

const args = parseArgs(process.argv.slice(2));
const query = args.query.join(" ").trim();
const tokens = tokenize(query);

if (!existsSync(indexPath)) {
  process.stderr.write(`pick: template index not found at ${indexPath}\n`);
  process.exit(1);
}
const index = JSON.parse(readFileSync(indexPath, "utf8"));

let templates = index.templates;
if (args.scheme) templates = templates.filter((t) => t.scheme === args.scheme);
if (args.formality) templates = templates.filter((t) => t.formality === args.formality);
if (args.density) templates = templates.filter((t) => t.density === args.density);

const ranked = templates
  .map((t) => ({
    slug: t.slug,
    name: t.name,
    tagline: t.tagline,
    best_for: t.best_for,
    score: scoreTemplate(t, tokens),
  }))
  .filter((r) => tokens.length === 0 || r.score > 0)
  .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
  .slice(0, Number.isFinite(args.limit) && args.limit > 0 ? args.limit : 5);

const pathFor = (slug) => `skills/html-slides/templates/${slug}/template.html`;

if (args.json) {
  process.stdout.write(
    JSON.stringify(ranked.map(({ slug, name, tagline, score }) => ({ slug, name, tagline, score }))),
  );
} else if (ranked.length === 0) {
  process.stdout.write("No templates matched. Try broader words, or drop a facet.\n");
} else {
  ranked.forEach((r, i) => {
    process.stdout.write(`${i + 1}. ${r.name} (${r.slug})\n   ${r.tagline}\n   best for: ${r.best_for}\n   ${pathFor(r.slug)}\n`);
  });
}
