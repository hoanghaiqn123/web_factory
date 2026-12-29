import { transformAsync } from "@babel/core";
import type { PluginObj } from "@babel/core";
import transformJsx from "@babel/plugin-transform-react-jsx";
import presetTypescript from "@babel/preset-typescript";
import stylex from "@stylexjs/babel-plugin";
import type { Rule } from "@stylexjs/babel-plugin";

export type CompiledBlock = { js: string; rules: Rule[] };

const ASTRYX_LAYERS = ["reset", "astryx-base", "astryx-theme"];

function allowedImports(allowed: ReadonlySet<string>): PluginObj {
  return {
    visitor: {
      ImportDeclaration(path) {
        const name = path.node.source.value;
        if (path.node.importKind !== "type" && !allowed.has(name)) {
          throw path.buildCodeFrameError(`Import "${name}" is not allowed in a block.`);
        }
      },
      "ExportNamedDeclaration|ExportAllDeclaration"(path: { node: object; buildCodeFrameError(message: string): Error }) {
        if ("source" in path.node && path.node.source) throw path.buildCodeFrameError("Re-exports are not allowed in a block.");
      },
      Import(path) {
        throw path.buildCodeFrameError("Dynamic import is not allowed in a block.");
      },
    },
  };
}

/** Turns one TypeScript block into browser JS and CSS. Does not check types. */
export async function compileBlock(id: string, source: string, allowed: ReadonlySet<string>): Promise<CompiledBlock> {
  const result = await transformAsync(source, {
    filename: `/blocks/${id}.tsx`,
    babelrc: false,
    configFile: false,
    presets: [presetTypescript],
    plugins: [
      allowedImports(allowed),
      [transformJsx, { runtime: "automatic" }],
      [
        stylex,
        {
          dev: false,
          runtimeInjection: false,
          // Resolves by name. The built-in modes read package.json from disk, which Workers do not have.
          unstable_moduleResolution: {
            type: "custom",
            filePathResolver: (importPath: string) => importPath,
            getCanonicalFilePath: (filePath: string) => filePath,
          },
        },
      ],
    ],
  });
  if (!result?.code) throw new Error("The block has no code.");

  const rules = (result.metadata as { stylex?: Rule[] } | undefined)?.stylex ?? [];
  return { js: result.code, rules };
}

/**
 * Builds one style sheet for a page. StyleX orders and numbers its layers by the rules it is given,
 * so a sheet per block would let blocks override each other.
 */
export function buildPageCss(rules: Rule[]): string {
  return stylex.processStylexRules(rules, { useLayers: { before: ASTRYX_LAYERS, prefix: "block" } });
}
