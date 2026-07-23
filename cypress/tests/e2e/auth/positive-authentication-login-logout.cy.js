import LoginPage from "../../../pages/LoginPage";
import AdminHomePage from "../../../pages/AdminHomePage";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";

describe("E2E - Autenticação", () => {
  it("login e logout", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();

    cy.visit("/");

    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);

    cy.url().should("include", "/admin/home");

    adminHomePage.logout();

    cy.url().should("include", "/login");
  });
});
