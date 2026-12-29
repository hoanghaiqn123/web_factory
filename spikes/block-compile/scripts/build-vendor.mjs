// Builds the shared libraries once and writes an import map, so blocks never bundle their own React or Astryx.
import { build } from "esbuild";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const OUT = "web/dist";
const CJS = ["react", "react/jsx-runtime", "react-dom", "react-dom/client"];
const astryx = JSON.parse(await readFile("node_modules/@astryxdesign/core/package.json", "utf8"));
const astryxEntries = Object.entries(astryx.exports)
  .filter(([key, value]) => key !== "." && !/internal|\*/.test(key) && String(value.default).endsWith(".js"))
  .map(([key]) => `@astryxdesign/core${key.slice(1)}`);
const names = [...CJS, "@stylexjs/stylex", "@astryxdesign/theme-neutral/built", ...astryxEntries];

const fileOf = (name) => name.replace(/^@/, "").replaceAll("/", "_");
const wrappers = {
  name: "wrappers",
  setup(b) {
    b.onResolve({ filter: /^vendor:/ }, ({ path }) => ({ path: path.slice(7), namespace: "vendor" }));
    b.onLoad({ filter: /.*/, namespace: "vendor" }, ({ path }) => ({
      resolveDir: process.cwd(),
      contents: CJS.includes(path)
        ? `import m from "${path}"; export default m; export const { ${Object.keys(require(path)).filter((k) => k !== "default").join(", ")} } = m;`
        : `export * from "${path}";`,
    }));
  },
};

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await build({
  entryPoints: Object.fromEntries(names.map((name) => [fileOf(name), `vendor:${name}`])),
  outdir: `${OUT}/vendor`, bundle: true, splitting: true, format: "esm", minify: true,
  define: { "process.env.NODE_ENV": '"production"' }, plugins: [wrappers],
});
await build({
  stdin: {
    resolveDir: process.cwd(), loader: "css",
    contents: ["theme-neutral/fonts.css", "core/reset.css", "core/astryx.css", "theme-neutral/theme.css"].map((f) => `@import "@astryxdesign/${f}";`).join("\n"),
  },
  outfile: `${OUT}/astryx.css`, bundle: true, minify: true, loader: { ".woff2": "file", ".woff": "file" },
});
const importMap = { imports: Object.fromEntries(names.map((name) => [name, `/vendor/${fileOf(name)}.js`])) };
await writeFile(`${OUT}/import-map.json`, JSON.stringify(importMap));
const html = await readFile("web/index.html", "utf8");
await writeFile(`${OUT}/index.html`, html.replace("__IMPORT_MAP__", JSON.stringify(importMap)));
console.log(`${names.length} shared modules`);
