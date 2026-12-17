/**
 * `zarazhangrui/beautiful-html-templates` vendoring descriptor.
 *
 * A lean mirror of `templates/**` plus the root `index.json`, remapped under
 * `skills/html-slides/templates/**`. The templates are a pure data library with
 * no host-coupled prose, so they ship byte-for-byte and need no transforms: the
 * Pi-specific reading (which template, how to present, how to adapt) lives in
 * the hand-written `html-slides` skill beside them. The shared core in
 * `scripts/lib/vendor.ts` does the fetch, copy, hashing, and `UPSTREAM.json`
 * work. Never hand-edit the vendored tree.
 */
import type { VendorSpec } from "../lib/vendor.ts";

const piHtmlSlides: VendorSpec = {
  repo: "https://github.com/zarazhangrui/beautiful-html-templates",
  refStrategy: { kind: "commit", commit: "e5e204fb1f3b06290846e7dcd7aceddabeceec8c" },
  include: [{ from: "templates", to: "skills/html-slides/templates" }],
  files: [{ from: "index.json", to: "skills/html-slides/templates/index.json" }],
  transforms: [],
  packageDir: "packages/pi-html-slides",
};

export default piHtmlSlides;
