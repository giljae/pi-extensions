import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { checkVendor } from "../../../scripts/lib/vendor.ts";
import spec from "../../../scripts/vendors/pi-ui-ux-pro-max.ts";

test("vendored tree matches UPSTREAM.json", () => {
  expect(checkVendor(spec)).toBe(true);
});

test("ui-ux-pro-max skill has search tooling and one Pi note", () => {
  const root = new URL("../skills/ui-ux-pro-max/", import.meta.url);
  expect(existsSync(new URL("SKILL.md", root))).toBe(true);
  expect(existsSync(new URL("scripts/search.py", root))).toBe(true);
  expect(existsSync(new URL("data/products.csv", root))).toBe(true);
  const text = readFileSync(new URL("SKILL.md", root), "utf8");
  expect(text.match(/On Pi, invoke this skill with/g)).toHaveLength(1);
});