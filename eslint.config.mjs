import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

export default defineConfig([
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ts.configs.recommended, hooks.configs.flat.recommended, next.configs["core-web-vitals"]],
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", ".design-rules/**", ".local/**", "test-results/**", "playwright-report/**"]),
]);
