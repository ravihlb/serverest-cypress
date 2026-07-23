import LoginPage from "../../../pages/LoginPage";
import { DEFAULT_PASSWORD } from "../../../support/data/users";
import { createAdminUser } from "../../../support/helpers/admin-helper";
import { verifyAlertMessage } from "../../../support/helpers/alert-helper";

describe("E2E - Autenticação (Login negativo)", () => {
  const loginPage = new LoginPage();

  beforeEach(() => {
    cy.visit("/");
  });

  it("rejeita login com senha inválida", () => {
    createAdminUser().then((adminUser) => {
      loginPage.login(adminUser.email, "senha_incorreta");

      cy.url().should("include", "/login");
      verifyAlertMessage("Email e/ou senha inválidos");
    });
  });

  it("rejeita login com e-mail inválido", () => {
    loginPage.login("naoexiste@qa.com", DEFAULT_PASSWORD);

    cy.url().should("include", "/login");
    verifyAlertMessage("Email e/ou senha inválidos");
  });

  it("rejeita login com e-mail vazio", () => {
    loginPage.fillForm({ email: "", password: DEFAULT_PASSWORD });
    loginPage.submit();

    cy.url().should("include", "/login");
    cy.url().should("not.include", "/admin/home");
  });

  it("rejeita login com senha vazia", () => {
    createAdminUser().then((adminUser) => {
      loginPage.fillForm({ email: adminUser.email, password: "" });
      loginPage.submit();

      cy.url().should("include", "/login");
      cy.url().should("not.include", "/admin/home");
    });
  });

  it("rejeita login com e-mail e senha vazios", () => {
    loginPage.fillForm({ email: "", password: "" });
    loginPage.submit();

    cy.url().should("include", "/login");
    cy.url().should("not.include", "/admin/home");
  });
});
