module.exports = {
  root: true,
  env: { browser: true, es2021: true, node: true },
  extends: ["eslint:recommended", "plugin:vue/vue3-recommended", "plugin:@typescript-eslint/recommended"],
  parser: "vue-eslint-parser",
  parserOptions: { parser: "@typescript-eslint/parser", ecmaVersion: "latest", sourceType: "module" },
  overrides: [
    {
      files: ["src/engine/**/*.ts"],
      rules: {
        "no-restricted-imports": ["error", { patterns: ["vue", "pinia", "vue/*", "pinia/*"] }],
      },
    },
    {
      files: ["src/engine/state.ts"],
      rules: {
        "no-restricted-imports": "off",
      },
    },
    {
      files: ["**/*.test.ts"],
      rules: {
        "no-restricted-imports": "off",
      },
    },
  ],
  rules: {},
};
