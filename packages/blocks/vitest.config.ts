import { readFile } from "node:fs/promises";
import { compileFrontendBlock } from "@web-factory/compiler";
import { defineConfig } from "vitest/config";

const BLOCK_FILE = /\/fe\/.+\/[A-Z]\w+\.tsx$/;

export default defineConfig({
  plugins: [
    {
      // Tests run the same compiled code as the page, because stylex.create only works after compilation.
      name: "compile-blocks",
      enforce: "pre",
      async load(path) {
        if (!BLOCK_FILE.test(path) || path.endsWith(".test.tsx")) return undefined;
        const source = await readFile(path, "utf8");
        const imports = [...source.matchAll(/from "([^"]+)"/g)].flatMap(([, name]) => (name ? [name] : []));
        return (await compileFrontendBlock("fe.test@1", source, new Set(imports))).js;
      },
    },
  ],
  // Astryx ships ES modules without file extensions in some imports, so Vite has to resolve them.
  test: { server: { deps: { inline: [/@astryxdesign/] } } },
});
