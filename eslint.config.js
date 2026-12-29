import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { importX } from "eslint-plugin-import-x";
import tseslint from "typescript-eslint";

const BE_FILES = ["apps/api/src/**/*.ts", "packages/runtime/src/**/*.ts", "packages/blocks/be/**/*.ts"];

const noConcreteClasses = {
  group: [
    "**/controllers/*",
    "**/services/*",
    "**/repositories/*",
    "**/providers/*Provider",
    "**/tools/*Tool",
    "**/tools/Toolbox",
    "**/agents/*Agent",
    "./*Controller",
    "./*Service",
    "./*Repository",
    "./*Provider",
    "!./Base*",
    "!./I[A-Z]*",
  ],
  caseSensitive: true,
  message: "Depend on the interface. Only container.ts creates classes.",
};

export default tseslint.config(
  { ignores: ["**/dist/**", "**/.wrangler/**", "spikes/**"] },
  ...tseslint.configs.strict,
  {
    plugins: { "import-x": importX },
    settings: { "import-x/resolver-next": [createTypeScriptImportResolver({ project: ["apps/*/tsconfig.json", "packages/*/tsconfig.json"] })] },
    rules: { "import-x/no-cycle": "error", "max-classes-per-file": ["error", 1] },
  },
  {
    // Small stand-ins next to the test that uses them.
    files: ["**/test/**"],
    rules: { "max-classes-per-file": "off", "@typescript-eslint/no-extraneous-class": "off" },
  },
  {
    // See .claude/rules/backend-oop.md
    files: BE_FILES,
    ignores: ["**/container.ts", "**/*.test.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noConcreteClasses] }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "ClassDeclaration[implements.length=0]",
          message: "Every class must implement an interface.",
        },
      ],
    },
  },
);
