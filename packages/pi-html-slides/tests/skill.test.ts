import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const skill = new URL("../skills/html-slides/", import.meta.url);
const text = readFileSync(new URL("SKILL.md", skill), "utf8");

test("skill frontmatter is valid", () => {
  expect(text.startsWith("---\n")).toBe(true);
  expect(text).toMatch(/\nname: html-slides\n/);
  expect(text).toMatch(/\ndescription: .+/);
});

test("every referenced file exists and the workflow names its tools", () => {
  for (const name of ["selection", "adapt", "presenter", "viewport-fit", "portability", "outline", "anti-slop"]) {
    expect(text).toContain(`references/${name}.md`);
    expect(existsSync(new URL(`references/${name}.md`, skill)), name).toBe(true);
  }
  expect(text).toContain("pick.mjs");
  expect(text).toContain("inline-fonts.mjs");
  expect(text).toContain("speaker notes");
});
