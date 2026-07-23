import LoginPage from "../../../pages/LoginPage";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";
import { verifyAlertMessage } from "../../../support/helpers/alert-helper";

describe("E2E - Autenticação (Login negativo)", () => {
  const loginPage = new LoginPage();

  beforeEach(() => {
    cy.visit("/");
  });

  it("rejeita login com senha inválida", () => {
    loginPage.login(ADMIN_EMAIL, "senha_incorreta");

    cy.url().should("include", "/login");
    verifyAlertMessage("Email e/ou senha inválidos");
  });

  it("rejeita login com e-mail inválido", () => {
    loginPage.login("naoexiste@qa.com", ADMIN_PASSWORD);

    cy.url().should("include", "/login");
    verifyAlertMessage("Email e/ou senha inválidos");
  });

  it("rejeita login com e-mail vazio", () => {
    loginPage.fillForm({ email: "", password: ADMIN_PASSWORD });
    loginPage.submit();

    cy.url().should("include", "/login");
    cy.url().should("not.include", "/admin/home");
  });

  it("rejeita login com senha vazia", () => {
    loginPage.fillForm({ email: ADMIN_EMAIL, password: "" });
    loginPage.submit();

    cy.url().should("include", "/login");
    cy.url().should("not.include", "/admin/home");
  });

  it("rejeita login com e-mail e senha vazios", () => {
    loginPage.fillForm({ email: "", password: "" });
    loginPage.submit();

    cy.url().should("include", "/login");
    cy.url().should("not.include", "/admin/home");
  });
});
