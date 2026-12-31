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
