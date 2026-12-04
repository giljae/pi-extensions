import { expect, test } from "vitest";
import spec, { piHostNote } from "../scripts/vendors/pi-ui-ux-pro-max.ts";

test("descriptor remaps upstream skill tree at a pinned commit", () => {
  expect(spec.include).toEqual([{ from: ".claude/skills/ui-ux-pro-max", to: "skills/ui-ux-pro-max" }]);
  expect(spec.packageDir).toBe("packages/pi-ui-ux-pro-max");
  expect(spec.transforms.map((t) => t.name)).toEqual(["pi-host-note"]);
});

test("piHostNote inserts once after frontmatter and throws when present", () => {
  const doc = "---\nname: ui-ux-pro-max\n---\n# X\n";
  const out = piHostNote.apply(doc, "skills/ui-ux-pro-max/SKILL.md");
  expect(out.match(/On Pi, invoke this skill with/g)).toHaveLength(1);
  expect(() => piHostNote.apply(out, "skills/ui-ux-pro-max/SKILL.md")).toThrow();
});

test("piHostNote.include only matches the ui-ux-pro-max skill", () => {
  expect(piHostNote.include("skills/ui-ux-pro-max/SKILL.md")).toBe(true);
  expect(piHostNote.include("skills/ui-ux-pro-max/scripts/search.py")).toBe(false);
});