import { defineConfig } from "cypress";

export default defineConfig({
  allowCypressEnv: false,
  experimentalRunAllSpecs: true,
  e2e: {
    baseUrl: "https://front.serverest.dev",
    specPattern: "cypress/tests/**/*.cy.js",
    supportFile: "cypress/support/config.js",
  },
});
