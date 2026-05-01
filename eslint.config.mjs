import nextConfig from "eslint-config-next";
import tseslint from "typescript-eslint";

const config = [
  {
    ignores: [".next/**", "node_modules/**"]
  },

  ...nextConfig,

  ...tseslint.configs.recommended,

  {
    rules: {
      "react/react-in-jsx-scope": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-empty-object-type": "warn"
    }
  }
];

export default config;
