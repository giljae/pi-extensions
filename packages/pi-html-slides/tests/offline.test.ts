import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { expect, test } from "vitest";

const run = promisify(execFile);
const skill = fileURLToPath(new URL("../skills/html-slides/", import.meta.url));
const vendor = path.join(skill, "runtime/vendor");
const script = path.join(skill, "scripts/inline-fonts.mjs");

test("chart.umd.min.js is pinned and licensed", () => {
  const js = readFileSync(path.join(vendor, "chart.umd.min.js"), "utf8");
  expect(js).toContain("Chart.js v4.4.7");
  expect(readFileSync(path.join(vendor, "CHARTJS-LICENSE"), "utf8")).toMatch(/MIT/i);
});

test("inline-fonts replaces the Google Fonts link with base64 @font-face", async () => {
  const server = createServer((req, res) => {
    if (req.url === "/css") {
      res.setHeader("content-type", "text/css");
      res.end("@font-face{font-family:X;src:url(/font.woff2) format('woff2')}");
    } else if (req.url === "/font.woff2") {
      res.end(Buffer.from([0, 1, 2, 3]));
    } else {
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  writeFileSync(input, `<link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet"><p>x</p>`);
  try {
    await run(process.execPath, [script, input, "--out", output, "--css-url", `http://127.0.0.1:${port}/css`]);
  } finally {
    server.close();
  }
  const html = readFileSync(output, "utf8");
  expect(html).toContain("data:font/woff2;base64,");
  expect(html).not.toContain("fonts.googleapis.com");
});

test("inline-fonts is a safe no-op without a font link", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  writeFileSync(input, "<p>no fonts here</p>");
  await run(process.execPath, [script, input, "--out", output]);
  expect(readFileSync(output, "utf8")).toBe("<p>no fonts here</p>");
});

test("inline-fonts leaves the input unchanged when the font CSS cannot be fetched", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  const html = `<link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet"><p>x</p>`;
  writeFileSync(input, html);
  // Port 1 refuses the connection, so the fetch fails.
  await run(process.execPath, [script, input, "--out", output, "--css-url", "http://127.0.0.1:1/css"]);
  expect(readFileSync(output, "utf8")).toBe(html);
});

test("inline-fonts skips the preconnect link and inlines the stylesheet", async () => {
  const server = createServer((req, res) => {
    if (req.url === "/css") {
      res.end("@font-face{font-family:X;src:url(/font.woff2) format('woff2')}");
    } else if (req.url === "/font.woff2") {
      res.end(Buffer.from([0, 1, 2, 3]));
    } else {
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  const dir = mkdtempSync(path.join(tmpdir(), "pi-slides-"));
  const input = path.join(dir, "in.html");
  const output = path.join(dir, "out.html");
  writeFileSync(
    input,
    `<link rel="preconnect" href="https://fonts.googleapis.com" /><link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet"><p>x</p>`,
  );
  try {
    await run(process.execPath, [script, input, "--out", output, "--css-url", `http://127.0.0.1:${port}/css`]);
  } finally {
    server.close();
  }
  const html = readFileSync(output, "utf8");
  expect(html).toContain("data:font/woff2;base64,");
  expect(html).not.toContain("fonts.googleapis.com");
  expect(html).not.toContain("fonts.gstatic.com");
  expect(html).not.toContain("/css2?family=X");
});
