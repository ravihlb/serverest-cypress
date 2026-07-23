export default class AdminHomePage {
  elements = {
    get usersListLink() {
      return cy.getByTestId("listarUsuarios");
    },
    get userRegisterLink() {
      return cy.getByTestId("cadastrarUsuarios");
    },
    get productsListLink() {
      return cy.getByTestId("listarProdutos");
    },
    get productRegisterLink() {
      return cy.getByTestId("cadastrarProdutos");
    },
    get logoutButton() {
      return cy.getByTestId("logout");
    },
  };

  openUsersList() {
    this.elements.usersListLink.click();
  }

  openUserRegister() {
    this.elements.userRegisterLink.click();
  }

  openProductsList() {
    this.elements.productsListLink.click();
  }

  openProductRegister() {
    this.elements.productRegisterLink.click();
  }

  logout() {
    this.elements.logoutButton.click();
  }
}
