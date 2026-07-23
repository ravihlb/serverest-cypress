export default class RegisterProductPage {
  elements = {
    get nameInput() {
      return cy.getByTestId("nome");
    },
    get priceInput() {
      return cy.getByTestId("preco");
    },
    get descriptionInput() {
      return cy.getByTestId("descricao");
    },
    get quantityInput() {
      return cy.getByTestId("quantity");
    },
    get submitButton() {
      return cy.getByTestId("cadastarProdutos");
    },
    get errorAlert() {
      return cy.get('[role="alert"]');
    },
  };

  fillForm({ nome, preco, descricao, quantidade }) {
    if (nome != null && nome !== "") {
      this.elements.nameInput.clear();
      this.elements.nameInput.type(nome);
    }

    if (preco != null && preco !== "") {
      this.elements.priceInput.clear();
      this.elements.priceInput.type(String(preco));
    }

    if (descricao != null && descricao !== "") {
      this.elements.descriptionInput.clear();
      this.elements.descriptionInput.type(descricao);
    }

    if (quantidade != null && quantidade !== "") {
      this.elements.quantityInput.clear();
      this.elements.quantityInput.type(String(quantidade));
    }
  }

  submit() {
    this.elements.submitButton.click();
  }

  register({ nome, preco, descricao, quantidade }) {
    this.fillForm({ nome, preco, descricao, quantidade });
    this.submit();
  }
}
