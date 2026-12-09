import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Ignore build output and generated types.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
