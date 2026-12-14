import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    rules: {
      // Client-only storage, browser APIs, and initial remote reads must be
      // synchronized after hydration; this rule treats those legitimate
      // boundaries as cascading-render errors.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default config;
