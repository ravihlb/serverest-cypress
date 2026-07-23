export default class RegisterUserPage {
  elements = {
    get nameInput() {
      return cy.getByTestId('nome');
    },
    get emailInput() {
      return cy.getByTestId('email');
    },
    get passwordInput() {
      return cy.getByTestId('password');
    },
    get adminCheckbox() {
      return cy.getByTestId('checkbox');
    },
    get submitButton() {
      return cy.getByTestId('cadastrarUsuario');
    },
  };

  fillForm({ nome, email, password, administrador }) {
    if (nome != null && nome !== "") {
      this.elements.nameInput.clear();
      this.elements.nameInput.type(nome);
    }

    if (email != null && email !== "") {
      this.elements.emailInput.clear();
      this.elements.emailInput.type(email);
    }

    if (password != null && password !== "") {
      this.elements.passwordInput.clear();
      this.elements.passwordInput.type(password);
    }

    if (administrador === true) {
      this.elements.adminCheckbox.check();
    }

    if (administrador === false) {
      this.elements.adminCheckbox.uncheck();
    }
  }

  submit() {
    this.elements.submitButton.click();
  }

  register({ nome, email, password, administrador = false }) {
    this.fillForm({ nome, email, password, administrador });
    this.submit();
  }
}
