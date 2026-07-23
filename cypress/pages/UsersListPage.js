export default class UsersListPage {
  elements = {
    userRow(email) {
      return cy.contains("tr", email);
    },
    deleteButtonInRow(email) {
      return cy.contains("tr", email).contains("button", "Excluir");
    },
  };

  deleteUser(email) {
    this.elements.deleteButtonInRow(email).click();
  }
}
