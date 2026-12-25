import js from "@eslint/js";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import { readdirSync } from "node:fs";
import tseslint from "typescript-eslint";

const COMPONENTS_DIR = "src/components";

const features = readdirSync(
  new URL(`${COMPONENTS_DIR}/features`, import.meta.url),
  { withFileTypes: true },
)
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

// Import direction for components: features -> shared -> ui.
// Each file must match only one of these blocks. In flat config, a later block
// replaces the options of an earlier block for the same rule.
const restrictImports = (dir, regex, message) => ({
  files: [`${COMPONENTS_DIR}/${dir}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ regex, message }] }],
  },
});

const importBoundaries = [
  restrictImports(
    "ui",
    "^(@/components/|(\\.\\./)+)(shared|features|layouts|routing)(/|$)",
    "ui components must not import from shared, features, layouts or routing.",
  ),
  restrictImports(
    "shared",
    "^(@/components/|(\\.\\./)+)(features|layouts|routing)(/|$)",
    "shared components must not import from features, layouts or routing.",
  ),
  ...features.map((feature) => {
    const others = features.filter((name) => name !== feature).join("|");
    return restrictImports(
      `features/${feature}`,
      `^(@/components/(features/(${others})|layouts|routing)|(\\.\\./)+(features/)?(${others}|layouts|routing))(/|$)`,
      "A feature must not import from a different feature, layouts or routing. Move common code to shared.",
    );
  }),
];

export default tseslint.config(
  { ignores: ["dist", "dev-dist", "coverage"] },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2020,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      "react-hooks": reactHooks,
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-hooks/incompatible-library": "off",
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/static-components": "off",
      "simple-import-sort/imports": [
        "error",
        {
          groups: [["^react$", "^react-dom"], ["^@?\\w"], ["^@/"], ["^\\."]],
        },
      ],
      "simple-import-sort/exports": "error",
    },
  },
  ...importBoundaries,
  // Must stay last: turns off rules that conflict with Prettier, then reports
  // remaining Prettier differences.
  eslintPluginPrettierRecommended,
);
