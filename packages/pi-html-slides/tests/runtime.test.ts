import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "vitest";

const base = new URL("../skills/html-slides/runtime/", import.meta.url);
const js = readFileSync(new URL("pi-slides.js", base), "utf8");
const css = readFileSync(new URL("pi-slides.css", base), "utf8");
const baseHtml = readFileSync(new URL("base.html", base), "utf8");

interface Step {
  index: number;
  step: number;
}

interface Runtime {
  fitScale(dw: number, dh: number, vw: number, vh: number): { scale: number; x: number; y: number };
  clampIndex(index: number, count: number): number;
  advance(state: Step, buildCounts: number[]): Step;
  retreat(state: Step, buildCounts: number[]): Step;
  hashToIndex(hash: string, count: number): number | null;
  indexToHash(index: number): string;
  notesFor(notes: string[] | null, index: number): string;
}

function load(): Runtime {
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  runInNewContext(js, sandbox);
  return sandbox.window.PiSlides as Runtime;
}

test("fitScale letterboxes and never returns NaN", () => {
  const s = load();
  expect(s.fitScale(1920, 1080, 1920, 1080)).toEqual({ scale: 1, x: 0, y: 0 });
  expect(s.fitScale(1920, 1080, 0, 0)).toEqual({ scale: 1, x: 0, y: 0 });
  expect(s.fitScale(1920, 1080, 960, 1080)).toEqual({ scale: 0.5, x: 0, y: 270 });
});

test("advance reveals builds before moving on", () => {
  const s = load();
  expect(s.advance({ index: 0, step: 0 }, [2, 1])).toEqual({ index: 0, step: 1 });
  expect(s.advance({ index: 0, step: 2 }, [2, 1])).toEqual({ index: 1, step: 0 });
  expect(s.advance({ index: 1, step: 1 }, [2, 1])).toEqual({ index: 1, step: 1 });
});

test("retreat restores a fully-built previous slide", () => {
  const s = load();
  expect(s.retreat({ index: 1, step: 0 }, [2, 1])).toEqual({ index: 0, step: 2 });
  expect(s.retreat({ index: 0, step: 0 }, [2, 1])).toEqual({ index: 0, step: 0 });
});

test("hash, notes and clamping round-trip", () => {
  const s = load();
  expect(s.hashToIndex("#/3", 5)).toBe(2);
  expect(s.hashToIndex("#/9", 5)).toBeNull();
  expect(s.hashToIndex("", 5)).toBeNull();
  expect(s.indexToHash(2)).toBe("#/3");
  expect(s.notesFor(null, 0)).toBe("");
  expect(s.notesFor(["a", "b"], 1)).toBe("b");
  expect(s.clampIndex(-1, 5)).toBe(0);
  expect(s.clampIndex(9, 5)).toBe(4);
});

test("base.html embeds the runtime and the DOM contract", () => {
  expect(baseHtml.includes(js)).toBe(true);
  expect(baseHtml.includes(css)).toBe(true);
  expect(baseHtml).toContain("<pi-deck");
  expect(baseHtml).toContain("data-build");
});

test("the runtime is safe to inline into an HTML script/style block", () => {
  expect(js).not.toMatch(/<\/script/i);
  expect(css).not.toMatch(/<\/style/i);
  const block = baseHtml.match(/<script>\n([\s\S]*?)\n<\/script>/);
  expect(block?.[1]).toBe(js);
});

test("overlays honor the hidden attribute over their display value", () => {
  expect(css).toMatch(/\.pi-overview\[hidden\]/);
  expect(css).toMatch(/display:\s*none/);
});
