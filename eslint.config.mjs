import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  ...next,
  ...ts,
  { rules: { "@next/next/no-img-element": "off", "@typescript-eslint/no-unused-vars": ["error", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }] } },
  { ignores: [".next/**", "data/**", "test-results/**", "playwright-report/**", "next-env.d.ts"] },
];
export default config;
