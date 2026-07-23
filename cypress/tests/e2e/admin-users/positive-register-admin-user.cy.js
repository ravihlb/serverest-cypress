import LoginPage from "../../../pages/LoginPage";
import AdminHomePage from "../../../pages/AdminHomePage";
import RegisterUserPage from "../../../pages/RegisterUserPage";
import UsersListPage from "../../../pages/UsersListPage";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DEFAULT_PASSWORD,
  uniqueEmail,
} from "../../../support/data/users";
import { verifyUserRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Cadastrar administrador)", () => {
  it("cadastra usuário administrador", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const registerUserPage = new RegisterUserPage();
    const usersListPage = new UsersListPage();
    const newUser = {
      nome: "Usuário Admin Teste",
      email: uniqueEmail("admin.teste"),
      password: DEFAULT_PASSWORD,
      administrador: true,
    };

    cy.visit("/");
    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    cy.url().should("include", "/admin/home");

    adminHomePage.openUserRegister();
    registerUserPage.register(newUser);

    cy.url().should("include", "/admin/listarusuarios");
    verifyUserRowVisible(usersListPage, newUser.email, { nome: newUser.nome });
  });
});
