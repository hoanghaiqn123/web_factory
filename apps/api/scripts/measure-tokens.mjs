// Compares the tokens of building a site from blocks with letting the same model write all the code.
// Calls a real model, so it costs money. Needs a running API that has been seeded.
// Usage: [API_URL=...] [RUNS=3] [WAYS=blocks,react,minimal] [OUT=folder] node scripts/measure-tokens.mjs [provider] [model]
import { mkdir, writeFile } from "node:fs/promises";

const API = process.env.API_URL ?? "http://localhost:8787";
const RUNS = Number(process.env.RUNS ?? 3);
const OUT = process.env.OUT;
const [provider = "deepseek", model = "deepseek-flash"] = process.argv.slice(2);

/** USD per million tokens of deepseek-flash outside peak hours, read on 2026-12-30. */
const PRICE = { input: 0.15, cacheRead: 0.003, output: 0.6 };

const SITES = {
  yoga: "Trang giới thiệu lớp yoga buổi sáng ở Đà Nẵng, khách để lại email để nhận lịch học",
  nails:
    "Website cho tiệm nail Lan Anh: trang chủ giới thiệu dịch vụ, trang bảng giá (sơn gel 150.000đ, đắp bột 300.000đ), trang liên hệ có form đặt lịch lấy tên, số điện thoại, ngày hẹn, ghi chú, có bản đồ. Mở cửa 9h-20h mỗi ngày, số 5 Lê Lợi, Huế, điện thoại 0905123456.",
  wedding:
    "Wedding page for Minh and Hoa, 12 May 2027, Hoi An. Guests write a message in a guest book, and everyone can see the messages. Add a short FAQ: parking is free, dress code is pastel.",
  bakery:
    "Landing page for a small bakery in Hue. Visitors can join a waiting list by email. Also show a map and opening hours.",
};

const RULES = `The site must look finished, work on phones, validate input on the server, save data in Cloudflare D1, and show loading, success and error states on forms. Write the site in the language of the request. Never invent facts such as an address or prices.
Answer with every file in full, each as its path followed by a code block, and nothing else.`;

const ALL_WAYS = {
  /** Both steps of the app: the wireframe, approved without changes, and then the blocks. */
  blocks: async (prompt, id) => {
    const drawn = await post(`/api/projects/${id}/wireframe`, { provider, model, prompt });
    if (!drawn.isSaved) return drawn;
    const built = await post(`/api/projects/${id}/build`, { provider, model, wireframe: drawn.project.wireframe });
    const usage = Object.fromEntries(Object.keys(built.usage).map((key) => [key, drawn.usage[key] + built.usage[key]]));
    return { ...built, usage, steps: { drawn: drawn.usage, built: built.usage }, turns: [drawn.turns, built.turns] };
  },
  /** The same stack that Web Factory exports: what a typical vibe-code tool writes. */
  react: (prompt) =>
    write(prompt, `You build websites with React and TypeScript, and a Hono backend on Cloudflare Workers. Include all source, CSS, config and SQL migration files needed to run it.\n${RULES}`),
  /** The cheapest honest way to write code, so the saving is not overstated. */
  minimal: (prompt) =>
    write(prompt, `You build websites with as little code as possible: one Cloudflare Worker in plain JavaScript that serves HTML, plus wrangler.toml and schema.sql. No frameworks and no build step.\n${RULES}`),
};

/** WAYS=blocks measures only that one, because writing all the code takes most of the time and money. */
const WAYS = Object.fromEntries(Object.entries(ALL_WAYS).filter(([way]) => !process.env.WAYS || process.env.WAYS.split(",").includes(way)));

async function post(path, body) {
  const response = await fetch(API + path, { method: "POST", body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(`${path}: ${JSON.stringify(result.error)}`);
  return result;
}

const write = (prompt, system) =>
  post("/api/ai/generate", {
    provider,
    model,
    system,
    messages: [{ role: "user", content: prompt }],
    maxOutputTokens: 64_000,
    effort: "low",
  });

async function measure(way, site, run) {
  const start = Date.now();
  const result = await WAYS[way](SITES[site], `measure-${site}-${run}`);
  const seconds = (Date.now() - start) / 1000;
  if (OUT) await writeFile(`${OUT}/${way}-${site}-${run}.json`, JSON.stringify(result, null, 2));
  const { inputTokens, cacheReadTokens, outputTokens } = result.usage;
  return {
    way,
    site,
    isComplete: way === "blocks" ? result.isSaved : result.stopReason === "completed",
    input: inputTokens + cacheReadTokens,
    output: outputTokens,
    usd: (inputTokens * PRICE.input + cacheReadTokens * PRICE.cacheRead + outputTokens * PRICE.output) / 1e6,
    usdNoCache: ((inputTokens + cacheReadTokens) * PRICE.input + outputTokens * PRICE.output) / 1e6,
    seconds,
  };
}

const average = (rows, key) => rows.reduce((sum, row) => sum + row[key], 0) / rows.length;

function summarize(rows) {
  return {
    complete: `${rows.filter(({ isComplete }) => isComplete).length}/${rows.length}`,
    input: Math.round(average(rows, "input")),
    output: Math.round(average(rows, "output")),
    usd: average(rows, "usd").toFixed(5),
    usdNoCache: average(rows, "usdNoCache").toFixed(5),
    seconds: Math.round(average(rows, "seconds")),
  };
}

if (OUT) await mkdir(OUT, { recursive: true });
const jobs = Object.keys(WAYS).flatMap((way) =>
  Object.keys(SITES).flatMap((site) => Array.from({ length: RUNS }, (_, run) => measure(way, site, run + 1))),
);
const settled = await Promise.allSettled(jobs);
for (const { reason } of settled.filter(({ status }) => status === "rejected")) console.error(String(reason));
const rows = settled.flatMap((job) => (job.status === "fulfilled" ? [job.value] : []));

const table = {};
for (const way of Object.keys(WAYS)) {
  const ofWay = rows.filter((row) => row.way === way);
  if (ofWay.length === 0) continue;
  for (const site of Object.keys(SITES)) {
    const ofSite = ofWay.filter((row) => row.site === site);
    if (ofSite.length > 0) table[`${way} ${site}`] = summarize(ofSite);
  }
  table[`${way} ALL`] = summarize(ofWay);
}
console.table(table);
