import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const script = fileURLToPath(new URL("../skills/html-slides/scripts/gallery.mjs", import.meta.url));
const committed = fileURLToPath(new URL("../gallery.html", import.meta.url));

test("gallery embeds all 34 templates with relative paths", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-gallery-"));
  const out = path.join(dir, "gallery.html");
  execFileSync(process.execPath, [script, "--out", out]);
  const html = readFileSync(out, "utf8");
  expect(html.match(/skills\/html-slides\/templates\//g)!.length).toBeGreaterThanOrEqual(34);
});

test("the committed gallery is current", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-gallery-"));
  const out = path.join(dir, "gallery.html");
  execFileSync(process.execPath, [script, "--out", out]);
  expect(readFileSync(out, "utf8")).toBe(readFileSync(committed, "utf8"));
});
