export function verifyAlertMessage(message) {
  cy.get('[role="alert"]').should("be.visible").and("contain", message);
}
