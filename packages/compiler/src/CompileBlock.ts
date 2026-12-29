// Packages that import this file do not include our .d.ts files on their own.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./BabelPlugins.d.ts" />
import { transformAsync } from "@babel/core";
import type { PluginItem, PluginObj } from "@babel/core";
import transformJsx from "@babel/plugin-transform-react-jsx";
import presetTypescript from "@babel/preset-typescript";
// The package entry for browsers and Workers pulls in all of @babel/standalone, so import the file directly.
import stylex from "@stylexjs/babel-plugin/lib/index.js";
import type { Rule } from "@stylexjs/babel-plugin";

export type CssRule = Rule;
export type CompiledBlock = { js: string; cssRules: CssRule[] };

/** Added by the JSX transform, not written by the block. */
const JSX_RUNTIME = "react/jsx-runtime";
const ASTRYX_LAYERS = ["reset", "astryx-base", "astryx-theme"];

/** Turns a React block into browser JavaScript and CSS rules. Does not check types. */
export async function compileFrontendBlock(
  id: string,
  source: string,
  allowedImports: ReadonlySet<string>,
): Promise<CompiledBlock> {
  return compile(`/blocks/${id}.tsx`, source, [
    restrictImports(new Set([...allowedImports, JSX_RUNTIME])),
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
  ]);
}

/** Turns a backend block into JavaScript for a Dynamic Worker. It may only import types. */
export async function compileBackendBlock(id: string, source: string): Promise<CompiledBlock> {
  return compile(`/blocks/${id}.ts`, source, [restrictImports(new Set())]);
}

/**
 * Builds one style sheet for a page. StyleX orders and numbers its layers by the rules it is given,
 * so a sheet per block would let blocks override each other.
 */
export function buildPageCss(rules: CssRule[]): string {
  return stylex.processStylexRules(rules, { useLayers: { before: ASTRYX_LAYERS, prefix: "block" } });
}

async function compile(filename: string, source: string, plugins: PluginItem[]): Promise<CompiledBlock> {
  const result = await transformAsync(source, {
    filename,
    babelrc: false,
    configFile: false,
    presets: [presetTypescript],
    plugins,
  });
  const cssRules = (result?.metadata as { stylex?: CssRule[] } | undefined)?.stylex ?? [];
  return { js: result?.code ?? "", cssRules };
}

function restrictImports(allowed: ReadonlySet<string>): PluginObj {
  let hasDefaultExport = false;
  return {
    pre() {
      hasDefaultExport = false;
    },
    visitor: {
      Program: {
        exit(path) {
          if (!hasDefaultExport) throw path.buildCodeFrameError("A block must have a default export.");
        },
      },
      ExportDefaultDeclaration() {
        hasDefaultExport = true;
      },
      ImportDeclaration(path) {
        const name = path.node.source.value;
        if (path.node.importKind !== "type" && !allowed.has(name)) {
          throw path.buildCodeFrameError(`Import "${name}" is not allowed in a block.`);
        }
      },
      ExportNamedDeclaration(path) {
        if (path.node.source) throw path.buildCodeFrameError("Re-exports are not allowed in a block.");
      },
      ExportAllDeclaration(path) {
        throw path.buildCodeFrameError("Re-exports are not allowed in a block.");
      },
      Import(path) {
        throw path.buildCodeFrameError("Dynamic import is not allowed in a block.");
      },
    },
  };
}
