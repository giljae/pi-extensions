import { expect, test } from "vitest";
import spec from "../scripts/vendors/pi-html-slides.ts";

test("descriptor mirrors templates + index.json at a pinned commit", () => {
  expect(spec.repo).toBe("https://github.com/zarazhangrui/beautiful-html-templates");
  expect(spec.refStrategy.kind).toBe("commit");
  expect((spec.refStrategy as { commit: string }).commit).toMatch(/^[0-9a-f]{40}$/);
  expect(spec.include).toEqual([{ from: "templates", to: "skills/html-slides/templates" }]);
  expect(spec.files).toEqual([{ from: "index.json", to: "skills/html-slides/templates/index.json" }]);
  expect(spec.transforms).toEqual([]);
  expect(spec.packageDir).toBe("packages/pi-html-slides");
});
