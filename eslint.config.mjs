import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

async function loadEslintPackage(specifier) {
  try {
    return await import(specifier);
  } catch {
    const entry = process.argv[1];
    if (entry) {
      const eslintDir = dirname(realpathSync(entry));
      const req = createRequire(resolve(eslintDir, "package.json"));
      return await import(pathToFileURL(req.resolve(specifier)).href);
    }
    throw new Error(`Unable to resolve ESLint dependency: ${specifier}`);
  }
}

const [{ default: js }, { default: tseslint }] = await Promise.all([
  loadEslintPackage("@eslint/js"),
  loadEslintPackage("typescript-eslint"),
]);

export default [
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "docs/**",
      ".agent/!(worktrees)/**",
      ".agent/*.*",
      ".claude/**",
      ".cursor/**",
      ".devin/**",
      ".github/**",
      ".vscode/**",
      ".windsurf/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ["**/eslint.config.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
      },
    },
  },
];
