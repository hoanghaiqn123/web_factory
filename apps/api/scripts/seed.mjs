// Publishes every block in packages/blocks and saves the example project. Needs `pnpm dev` to be running.
import { glob, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const API = process.env.API_URL ?? "http://localhost:8787";
const BLOCKS = fileURLToPath(new URL("../../../packages/blocks/", import.meta.url));

async function send(method, path, body) {
  const response = await fetch(`${API}${path}`, { method, body: JSON.stringify(body) });
  const result = await response.json();
  if (response.ok || result.error?.code === "block_exists") return result;
  throw new Error(`${path}: ${JSON.stringify(result.error, null, 2)}`);
}

for await (const path of glob("{fe,be}/*/v*/manifest.json", { cwd: BLOCKS })) {
  const folder = `${BLOCKS}${path.replace("manifest.json", "")}`;
  const files = await Array.fromAsync(glob("*.{ts,tsx}", { cwd: folder }));
  const [sourceFile, ...others] = files.filter((file) => !file.includes(".test."));
  if (!sourceFile || others.length > 0) throw new Error(`${folder} must hold exactly one source file.`);

  const manifest = JSON.parse(await readFile(`${BLOCKS}${path}`, "utf8"));
  const result = await send("POST", "/api/blocks", { manifest, source: await readFile(folder + sourceFile, "utf8") });
  console.log(result.error ? `${manifest.id}: already published` : `${manifest.id}: published`);
}

const blueprint = JSON.parse(await readFile(new URL("../examples/newsletter.json", import.meta.url), "utf8"));
const { previewPath } = await send("PUT", "/api/projects/newsletter/blueprint", blueprint);
console.log(`Open ${API}${previewPath}`);
