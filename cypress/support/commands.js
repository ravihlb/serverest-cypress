import { authenticateViaApi } from "./helpers/auth-helper";

Cypress.Commands.add("getByTestId", (testId) => {
  return cy.get(`[data-testid='${testId}']`);
});

Cypress.Commands.add("authenticateViaApi", (user, token, options) => {
  return authenticateViaApi(user, token, options);
});
