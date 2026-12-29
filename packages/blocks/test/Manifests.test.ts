import { glob, readFile } from "node:fs/promises";
import { basename, dirname } from "node:path";
import { parseBlockManifest } from "@web-factory/schema";
import { expect, it } from "vitest";

const ROOT = `${import.meta.dirname}/..`;
const paths = await Array.fromAsync(glob("{fe,be}/*/v*/manifest.json", { cwd: ROOT }));

it.each(paths)("%s is valid and matches its folder", async (path) => {
  const result = parseBlockManifest(JSON.parse(await readFile(`${ROOT}/${path}`, "utf8")));
  expect(result).toMatchObject({ ok: true });

  const version = basename(dirname(path)).slice(1);
  const [kind, name] = path.split("/");
  expect(result.ok && result.value.id).toBe(`${kind}.${name}@${version}`);
});
