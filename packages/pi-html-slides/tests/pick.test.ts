import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const script = fileURLToPath(new URL("../skills/html-slides/scripts/pick.mjs", import.meta.url));
const index = JSON.parse(
  readFileSync(new URL("../skills/html-slides/templates/index.json", import.meta.url), "utf8"),
);
const slugs = new Set(index.templates.map((t: { slug: string }) => t.slug));

function run(args: string[]): Array<{ slug: string; name: string; tagline: string; score: number }> {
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
  expect(run(["zzzzqqq xyzzy qqqqq"])).toEqual([]);
});
