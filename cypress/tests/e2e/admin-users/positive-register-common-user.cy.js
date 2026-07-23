import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import RegisterUserPage from "../../../pages/RegisterUserPage";
import UsersListPage from "../../../pages/UsersListPage";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DEFAULT_PASSWORD,
  uniqueEmail,
} from "../../../support/data/users";
import { verifyUserRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Cadastrar comum)", () => {
  it("cadastra usuário comum", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const registerUserPage = new RegisterUserPage();
    const usersListPage = new UsersListPage();
    const newUser = {
      nome: "Usuário Comum Teste",
      email: uniqueEmail("comum.teste"),
      password: DEFAULT_PASSWORD,
      administrador: false,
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
