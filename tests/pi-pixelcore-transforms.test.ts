import { expect, test } from "vitest";
import spec, { piHostNote, piSkillDir } from "../scripts/vendors/pi-pixelcore.ts";

test("descriptor mirrors the skill tree at a pinned commit", () => {
  expect(spec.repo).toBe("https://github.com/xikhar/pixelcore");
  expect(spec.refStrategy).toEqual({ kind: "commit", commit: "d136d716ee02b6f2df9df9ccdcaea386108ba0e3" });
  expect(spec.include).toEqual([{ from: "skills/pixelcore", to: "skills/pixelcore" }]);
  expect(spec.files).toEqual([{ from: "CHANGELOG.md", to: "skills/pixelcore/CHANGELOG.md" }]);
  expect(spec.packageDir).toBe("packages/pi-pixelcore");
  expect(spec.transforms.map((t) => t.name)).toEqual(["pi-skill-dir", "pi-host-note"]);
});

test("piSkillDir rewrites the Claude Code path variable once and throws when it is gone", () => {
  const doc = "---\nname: pixelcore\n---\nPaths are relative to this skill's folder (`${CLAUDE_SKILL_DIR}`), `$S` in commands.\n";
  const out = piSkillDir.apply(doc, "skills/pixelcore/SKILL.md");
  expect(out).not.toContain("CLAUDE_SKILL_DIR");
  expect(out).toContain("the directory holding `SKILL.md`");
  expect(out).toContain("folder (the directory holding `SKILL.md`), `$S` in commands.");
  expect(() => piSkillDir.apply(out, "skills/pixelcore/SKILL.md")).toThrow();
});

test("piHostNote inserts once after frontmatter and throws when present", () => {
  const doc = "---\nname: pixelcore\n---\n# pixelcore\n";
  const out = piHostNote.apply(doc, "skills/pixelcore/SKILL.md");
  expect(out.match(/On Pi, invoke this skill with/g)).toHaveLength(1);
  expect(out.indexOf("On Pi, invoke this skill with")).toBeLessThan(out.indexOf("# pixelcore"));
  expect(() => piHostNote.apply(out, "skills/pixelcore/SKILL.md")).toThrow();
});

test("both transforms only match skills/pixelcore/SKILL.md", () => {
  expect(piSkillDir.include("skills/pixelcore/SKILL.md")).toBe(true);
  expect(piSkillDir.include("skills/pixelcore/references/light.md")).toBe(false);
  expect(piHostNote.include("skills/pixelcore/SKILL.md")).toBe(true);
  expect(piHostNote.include("skills/pixelcore/scripts/preview.mjs")).toBe(false);
});
