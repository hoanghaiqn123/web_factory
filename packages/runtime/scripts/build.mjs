// Builds what the preview needs once, so that adding a block never needs a build:
// - dist/assets: shared libraries, the page script and the Astryx styles, served as static files
// - dist/BackendCode.js: the backend runtime as a string, loaded into each project's Dynamic Worker
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const require = createRequire(import.meta.url);
const ASSETS = "dist/assets";
const COMMON_JS = ["react", "react/jsx-runtime", "react-dom", "react-dom/client"];

const astryx = JSON.parse(await readFile("node_modules/@astryxdesign/core/package.json", "utf8"));
const astryxModules = Object.entries(astryx.exports)
  .filter(([key, value]) => key !== "." && !/internal|\*/.test(key) && String(value.default).endsWith(".js"))
  .map(([key]) => `@astryxdesign/core${key.slice(1)}`);
const modules = [...COMMON_JS, "@stylexjs/stylex", "@astryxdesign/theme-neutral/built", ...astryxModules];

// One file per language, such as locales/vi.js. A site only loads its own.
const LOCALES = "node_modules/@astryxdesign/core/dist/i18n/generated-locales";
const MAIN_REGIONS = { zh: "zh-CN", pt: "pt-BR" };
const localeNames = (await readdir(LOCALES)).flatMap((file) => /^(.+)\.generated\.js$/.exec(file)?.[1] ?? []);
const locales = Object.fromEntries(
  localeNames.map((name) => [name.slice(0, 2), name]).filter(([language, name]) => (MAIN_REGIONS[language] ?? name) === name),
);
const toFileName = (name) => name.replace(/^@/, "").replaceAll("/", "_");

/** React is CommonJS, so its names have to be exported one by one. */
function toModuleSource(name) {
  if (!COMMON_JS.includes(name)) return `export * from "${name}";`;
  const names = Object.keys(require(name)).filter((key) => key !== "default");
  return `import module from "${name}"; export default module; export const { ${names.join(", ")} } = module;`;
}
const sharedModules = {
  name: "shared-modules",
  setup(context) {
    context.onResolve({ filter: /^shared:/ }, ({ path }) => ({ path: path.slice("shared:".length), namespace: "shared" }));
    context.onLoad({ filter: /.*/, namespace: "shared" }, ({ path }) => ({ resolveDir: process.cwd(), contents: toModuleSource(path) }));
  },
};

await rm("dist", { recursive: true, force: true });
await mkdir(ASSETS, { recursive: true });
const browser = { bundle: true, format: "esm", minify: true, target: "es2023", define: { "process.env.NODE_ENV": '"production"' } };
const cssFiles = [
  "@astryxdesign/theme-neutral/fonts.css",
  "@web-factory/styles/fonts.css",
  "@astryxdesign/core/reset.css",
  "@astryxdesign/core/astryx.css",
  "@astryxdesign/theme-neutral/theme.css",
];
const [backend] = await Promise.all([
  build({ entryPoints: ["src/backend/index.ts"], bundle: true, format: "esm", target: "es2023", write: false }),
  build({
    ...browser,
    entryPoints: Object.fromEntries(modules.map((name) => [toFileName(name), `shared:${name}`])),
    outdir: `${ASSETS}/shared`,
    splitting: true,
    plugins: [sharedModules],
  }),
  build({
    ...browser,
    entryPoints: Object.fromEntries(Object.entries(locales).map(([language, name]) => [language, `${LOCALES}/${name}.generated.js`])),
    outdir: `${ASSETS}/locales`,
  }),
  build({ ...browser, entryPoints: ["src/frontend/main.tsx"], outfile: `${ASSETS}/preview.js`, jsx: "automatic", external: modules }),
  build({
    stdin: { contents: cssFiles.map((file) => `@import "${file}";`).join("\n"), resolveDir: process.cwd(), loader: "css" },
    bundle: true,
    minify: true,
    outfile: `${ASSETS}/astryx.css`,
    loader: { ".woff2": "file", ".woff": "file" },
  }),
]);

const imports = Object.fromEntries(modules.map((name) => [name, `/shared/${toFileName(name)}.js`]));
await Promise.all([
  writeFile(`${ASSETS}/import-map.json`, JSON.stringify({ imports })),
  // The preview runs in a sandbox with its own origin, so it loads these files from another origin.
  writeFile(`${ASSETS}/_headers`, "/*\n  Access-Control-Allow-Origin: *\n"),
  writeFile("dist/BackendCode.js", `export default ${JSON.stringify(backend.outputFiles[0].text)};\n`),
  writeFile("dist/BackendCode.d.ts", "declare const code: string;\nexport default code;\n"),
]);
