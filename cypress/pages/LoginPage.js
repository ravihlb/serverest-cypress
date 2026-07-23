export default class LoginPage {
  elements = {
    get emailInput() {
      return cy.getByTestId("email");
    },
    get passwordInput() {
      return cy.getByTestId("senha");
    },
    get submitButton() {
      return cy.getByTestId("entrar");
    },
    get errorAlert() {
      return cy.get('[role="alert"]');
    },
  };

  login(email, password) {
    this.fillForm({ email, password });
    this.submit();
  }

  fillForm({ email, password }) {
    if (email != null && email !== "") {
      this.elements.emailInput.clear();
      this.elements.emailInput.type(email);
    }

    if (password != null && password !== "") {
      this.elements.passwordInput.clear();
      this.elements.passwordInput.type(password);
    }
  }

  submit() {
    this.elements.submitButton.click();
  }
}
