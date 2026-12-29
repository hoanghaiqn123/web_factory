// Runs against `pnpm dev`. Adds blocks while the page is open, then checks what the browser shows.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const URL = "http://localhost:8797";
const run = Date.now();
const read = (name) => readFile(`blocks/${name}.tsx`, "utf8");
async function save(id, source) {
  const start = performance.now();
  const response = await fetch(`${URL}/blocks`, { method: "POST", body: JSON.stringify({ id, source }) });
  return { status: response.status, ms: Math.round(performance.now() - start), ...(await response.json()) };
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
try {
  const page = await browser.newPage();
  const problems = [];
  const downloads = [];
  page.on("console", (m) => ["error", "warn"].includes(m.type()) && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", async (r) => { try { downloads.push((await r.buffer()).length); } catch {} });
  await page.setViewport({ width: 900, height: 500 });
  await page.goto(URL, { waitUntil: "networkidle0" });

  const [hero, note] = [`fe.hero@${run}`, `fe.note@${run}`];
  console.log("first compile", await save(hero, await read("hero")));
  console.log("note", await save(note, await read("note")));
  const add = (id, props) => page.evaluate((i, p) => window.addBlock(i, p), id, props);
  await add(note, { text: "Khối nạp trước." });
  await add(hero, { title: "Khối lấy từ D1" });
  await page.waitForSelector("section");
  await page.click("section button");
  await page.click("section button");

  const css = (selector, key) => page.$eval(selector, (el, k) => getComputedStyle(el)[k], key);
  assert.match(await page.$eval("section button", (el) => el.textContent), /2/);
  assert.equal(await css("section", "paddingLeft"), "16px");
  assert.equal(await css("section", "paddingTop"), "40px");
  assert.equal(await css("aside", "paddingTop"), "48px", "a block loaded later must not override this");
  assert.equal(await css("section", "maxWidth"), "700px");
  assert.notEqual(await css("section", "animationName"), "none");
  const hover = await css("section", "backgroundColor");
  await page.mouse.move(890, 490);
  assert.notEqual(await css("section", "backgroundColor"), hover);
  const cssTimes = [];
  for (let i = 0; i < 20; i++) {
    const start = performance.now();
    await (await fetch(`${URL}/page.css?block=${hero}&block=${note}`)).text();
    cssTimes.push(Math.round(performance.now() - start));
  }
  console.log("page css ms: median", cssTimes.sort((a, b) => a - b)[10]);
  await page.screenshot({ path: ".wrangler/page.png" });
  await page.setViewport({ width: 500, height: 500 });
  assert.equal(await css("section", "paddingTop"), "24px");
  assert.deepEqual(problems, []);
  console.log("page OK, downloaded KB (uncompressed):", Math.round(downloads.reduce((a, b) => a + b, 0) / 1024));

  const bad = {
    syntax: "export default function A( {",
    import: 'import fs from "node:fs"; export default fs;',
    dynamicImport: 'export default () => import("https://example.com/x.js");',
    reExport: 'export * from "https://example.com/x.js";',
    unknownToken: 'import * as s from "@stylexjs/stylex"; const a = window.x; export const b = s.create({ r: { color: a } });',
  };
  for (const [name, source] of Object.entries(bad)) {
    const result = await save(`fe.bad-${name.toLowerCase()}@${run}`, source);
    console.log(name, result.status, result.error?.split("\n")[0]);
    assert.equal(result.status, 400);
  }
  console.log("same version again", (await save(hero, await read("hero"))).error);
  console.log("wrong type, still accepted:", (await save(`fe.type@${run}`, 'const a: number = "x"; export default () => a;')).status);

  const times = [];
  for (let i = 0; i < 20; i++) times.push((await save(`fe.t${i}@${run}`, await read("hero"))).ms);
  times.sort((a, b) => a - b);
  console.log("compile + save ms: median", times[10], "max", times[19]);
} finally {
  await browser.close();
}
