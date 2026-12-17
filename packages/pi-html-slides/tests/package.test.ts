import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const base = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", base), "utf8"));

test("manifest follows the package conventions", () => {
  expect(pkg.name).toBe("@giljae/pi-html-slides");
  expect(pkg.license).toBe("MIT");
  expect(pkg.keywords).toContain("pi-package");
  expect(pkg.publishConfig.access).toBe("public");
  expect(pkg.files).toContain("gallery.html");
  expect(pkg.pi.skills).toEqual(["./skills"]);
  expect(pkg.pi.prompts).toEqual(["./prompts/*.md"]);
  expect(pkg.repository.directory).toBe("packages/pi-html-slides");
  expect(existsSync(new URL("LICENSE", base))).toBe(true);
  expect(existsSync(new URL("NOTICE", base))).toBe(true);
});

test("every README image reference exists and docs ship", () => {
  expect(pkg.files).toContain("docs");
  const readme = readFileSync(new URL("README.md", base), "utf8");
  const refs = [...readme.matchAll(/src="(docs\/images\/[^"]+)"/g)].map((m) => m[1]);
  expect(refs.length).toBeGreaterThan(4);
  for (const ref of refs) expect(existsSync(new URL(ref, base)), ref).toBe(true);
});
