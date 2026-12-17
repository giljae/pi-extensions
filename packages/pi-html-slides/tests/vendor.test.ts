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
