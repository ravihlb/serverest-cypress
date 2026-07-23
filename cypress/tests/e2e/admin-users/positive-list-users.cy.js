import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import UsersListPage from "../../../pages/UsersListPage";
import {
  ADMIN_EMAIL,
  ADMIN_NAME,
  ADMIN_PASSWORD,
} from "../../../support/data/users";
import { verifyUserRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Listar)", () => {
  it("lista usuários cadastrados", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();

    cy.visit("/");
    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    cy.url().should("include", "/admin/home");

    adminHomePage.openUsersList();

    cy.url().should("include", "/admin/listarusuarios");
    verifyUserRowVisible(usersListPage, ADMIN_EMAIL, { nome: ADMIN_NAME });
  });
});
