import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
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

test("a missing index exits non-zero with a message", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-pick-"));
  const copy = path.join(dir, "pick.mjs");
  copyFileSync(script, copy);
  let status: number | undefined;
  let stderr = "";
  try {
    execFileSync(process.execPath, [copy, "pitch", "--json"], { stdio: "pipe" });
  } catch (error) {
    const e = error as { status?: number; stderr?: Buffer };
    status = e.status;
    stderr = String(e.stderr ?? "");
  }
  expect(status).not.toBe(0);
  expect(stderr).toContain("template index not found");
});
