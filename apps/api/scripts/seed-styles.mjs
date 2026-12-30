// Adds the styles in packages/styles/seeds to the database. Styles that are already there stay as they are.
// Writes to D1 directly, because the API is closed in production.
// Usage: node scripts/seed-styles.mjs --local [--persist-to folder]   or   node scripts/seed-styles.mjs --remote
import { execFileSync } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SEEDS = fileURLToPath(new URL("../../../packages/styles/seeds/", import.meta.url));
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const target = process.argv.slice(2);
if (!target.includes("--local") && !target.includes("--remote")) throw new Error("Choose --local or --remote.");

const quote = (text) => `'${text.replaceAll("'", "''")}'`;
const files = (await readdir(SEEDS)).filter((file) => file.endsWith(".json")).sort();
const styles = await Promise.all(files.map(async (file) => JSON.parse(await readFile(SEEDS + file, "utf8"))));
const rows = styles.map((style) => `(${quote(style.id)}, ${quote(JSON.stringify(style))})`);

const folder = await mkdtemp(join(tmpdir(), "web-factory-styles-"));
try {
  const file = join(folder, "styles.sql");
  await writeFile(file, `INSERT INTO styles (id, style) VALUES\n${rows.join(",\n")}\nON CONFLICT DO NOTHING;\n`);
  execFileSync("npx", ["wrangler", "d1", "execute", "DB", ...target, "--file", file, "--yes"], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
  console.log(`Seeded ${styles.length} styles.`);
} finally {
  await rm(folder, { recursive: true });
}
