/**
 * `xikhar/pixelcore` vendoring descriptor.
 *
 * A mirror of the skill tree (`skills/pixelcore/**`) plus the repo-root
 * `CHANGELOG.md`, remapped inside the skill directory so the in-skill pointers
 * to it (`scripts/lib/rows.mjs`, the upgrade notes) resolve. Adapted only by the
 * two fail-loud transforms below. The shared core in `scripts/lib/vendor.ts`
 * does the fetch, copy, hashing, and `UPSTREAM.json` work. Never hand-edit the
 * vendored tree.
 */
import type { Transform, VendorSpec } from "../lib/vendor.ts";

const SKILL_FILE = "skills/pixelcore/SKILL.md";

const DIR_ANCHOR = "(`${CLAUDE_SKILL_DIR}`)";
const DIR_REPLACEMENT = "(the directory holding `SKILL.md`)";

const PI_NOTE_MARKER = "On Pi, invoke this skill with";
const PI_NOTE =
  "> On Pi, invoke this skill with `/skill:pixelcore` (or the `/pixelcore` prompt template). " +
  "The installed package is read-only: start a project in a scratch directory with " +
  "`node <skill-dir>/scripts/new-project.mjs` and run every script by absolute path. Needs " +
  "Node 22+ and Chrome/Chromium; on Windows set `CHROME=C:\\Program Files\\Google\\Chrome\\" +
  "Application\\chrome.exe`. ffmpeg is optional for MP4 and GIF. Check the machine with " +
  "`node <skill-dir>/scripts/selftest.mjs`.";

function frontmatterEnd(text: string): number {
  if (!text.startsWith("---\n")) throw new Error("missing frontmatter");
  const close = text.indexOf("\n---", 4);
  if (close === -1) throw new Error("unterminated frontmatter");
  return close + "\n---".length;
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

/** Replace Claude Code's `${CLAUDE_SKILL_DIR}` with a Pi-neutral phrase. */
export const piSkillDir: Transform = {
  name: "pi-skill-dir",
  include: (relPath) => relPath === SKILL_FILE,
  apply: (text) => {
    const matches = count(text, DIR_ANCHOR);
    if (matches !== 1) throw new Error(`path anchor not found or ambiguous (${matches} matches)`);
    return text.replace(DIR_ANCHOR, DIR_REPLACEMENT);
  },
};

/** Note the Pi invocation, the required runtime, and the read-only package layout. */
export const piHostNote: Transform = {
  name: "pi-host-note",
  include: (relPath) => relPath === SKILL_FILE,
  apply: (text) => {
    if (text.includes(PI_NOTE_MARKER)) throw new Error("Pi note already present");
    const at = frontmatterEnd(text);
    return `${text.slice(0, at)}\n\n${PI_NOTE}\n${text.slice(at).replace(/^\n+/, "\n")}`;
  },
};

const piPixelcore: VendorSpec = {
  repo: "https://github.com/xikhar/pixelcore",
  refStrategy: { kind: "commit", commit: "d136d716ee02b6f2df9df9ccdcaea386108ba0e3" },
  include: [{ from: "skills/pixelcore", to: "skills/pixelcore" }],
  files: [{ from: "CHANGELOG.md", to: "skills/pixelcore/CHANGELOG.md" }],
  transforms: [piSkillDir, piHostNote],
  packageDir: "packages/pi-pixelcore",
};

export default piPixelcore;
