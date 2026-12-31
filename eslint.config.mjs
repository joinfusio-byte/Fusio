import js from "@eslint/js";
import tseslint from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  { ignores: ["**/node_modules/**", "**/.next/**", "**/dist/**", "**/.turbo/**", "**/next-env.d.ts", "test-results/**", "playwright-report/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { plugins: { "react-hooks": hooks }, rules: { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "warn" } },
  { files: ["**/*.{js,mjs}"], languageOptions: { globals: { process: "readonly", console: "readonly", require: "readonly", fetch: "readonly", Buffer: "readonly", URL: "readonly", document: "readonly", localStorage: "readonly", navigator: "readonly", self: "readonly", caches: "readonly", getComputedStyle: "readonly" } }, rules: { "@typescript-eslint/no-require-imports": "off" } },
);
