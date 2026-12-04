/**
 * `nextlevelbuilder/ui-ux-pro-max-skill` vendoring descriptor.
 *
 * A full mirror of `.claude/skills/ui-ux-pro-max/**`, remapped to
 * `skills/ui-ux-pro-max/**`, adapted only by the `pi-host-note` transform.
 * The shared core in `scripts/lib/vendor.ts` does the fetch, copy, hashing, and
 * `UPSTREAM.json` work. Never hand-edit the vendored tree.
 */
import type { Transform, VendorSpec } from "../lib/vendor.ts";

const SKILL_FILE = "skills/ui-ux-pro-max/SKILL.md";
const PI_NOTE_MARKER = "On Pi, invoke this skill with";
const PI_NOTE =
  "> On Pi, invoke this skill with `/skill:ui-ux-pro-max` (or the `/ui-ux` prompt template). " +
  "Project context lives in `AGENTS.md` (Pi reads it automatically). " +
  "This package installs read-only under your Pi agent directory — run " +
  "`scripts/search.py` via its absolute path inside `skills/ui-ux-pro-max/` " +
  "(`python3` if `python` is missing). Requires Python 3.x with no extra deps.";

function frontmatterEnd(text: string): number {
  if (!text.startsWith("---\n")) throw new Error("missing frontmatter");
  const close = text.indexOf("\n---", 4);
  if (close === -1) throw new Error("unterminated frontmatter");
  return close + "\n---".length;
}

/** Pi invocation, AGENTS.md, and the read-only search.py path. */
export const piHostNote: Transform = {
  name: "pi-host-note",
  include: (relPath) => relPath === SKILL_FILE,
  apply: (text) => {
    if (text.includes(PI_NOTE_MARKER)) throw new Error("Pi note already present");
    const at = frontmatterEnd(text);
    return `${text.slice(0, at)}\n\n${PI_NOTE}\n${text.slice(at)}`;
  },
};

const piUiUxProMax: VendorSpec = {
  repo: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
  refStrategy: { kind: "commit", commit: "eceaaca451febd5d6928f7edde90809ad20d7831" },
  include: [{ from: ".claude/skills/ui-ux-pro-max", to: "skills/ui-ux-pro-max" }],
  transforms: [piHostNote],
  packageDir: "packages/pi-ui-ux-pro-max",
};

export default piUiUxProMax;