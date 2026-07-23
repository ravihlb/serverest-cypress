export default class ProductsListPage {
  elements = {
    productRow(name) {
      return cy.contains("tr", name);
    },
    deleteButtonInRow(name) {
      return cy.contains("tr", name).contains("button", "Excluir");
    },
  };

  deleteProduct(name) {
    cy.on("window:confirm", () => true);
    this.elements.deleteButtonInRow(name).click();
  }
}
