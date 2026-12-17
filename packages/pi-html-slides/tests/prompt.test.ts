import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const base = new URL("../", import.meta.url);

test("prompt template exists and invokes the skill", () => {
  const file = new URL("prompts/slides.md", base);
  expect(existsSync(file)).toBe(true);
  const text = readFileSync(file, "utf8");
  expect(text.startsWith("---\n")).toBe(true);
  expect(text).toMatch(/\nargument-hint:/);
  expect(text).toContain("html-slides");
});

test("README documents install, the command, and attribution", () => {
  const text = readFileSync(new URL("README.md", base), "utf8");
  expect(text).toContain("pi install npm:@giljae/pi-html-slides");
  expect(text).toContain("/slides");
  expect(text).toMatch(/beautiful-html-templates/);
  expect(text).toMatch(/not affiliated/i);
});
