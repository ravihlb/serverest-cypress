import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import { createAdminUser } from "../../../support/helpers/admin-helper";

describe("E2E - Autenticação", () => {
  it("login e logout", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();

    createAdminUser().then((adminUser) => {
      cy.visit("/");
      loginPage.login(adminUser.email, adminUser.password);

      cy.url().should("include", "/admin/home");

      adminHomePage.logout();

      cy.url().should("include", "/login");
    });
  });
});
