import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// eslint-config-next v16 ships flat configs natively; FlatCompat is no
// longer needed (and breaks on them).
const eslintConfig = [
  {
    ignores: [".next/**", "node_modules/**", "out/**", "next-env.d.ts"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Pre-existing mounted/sync-from-URL effect patterns; refactor
      // component by component before promoting back to an error.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default eslintConfig;
