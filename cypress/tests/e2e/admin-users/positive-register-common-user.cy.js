import AdminHomePage from "../../../pages/AdminHomePage";
import RegisterUserPage from "../../../pages/RegisterUserPage";
import UsersListPage from "../../../pages/UsersListPage";
import { DEFAULT_PASSWORD, uniqueEmail } from "../../../support/data/users";
import { createAdminUser } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import { verifyUserRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Cadastrar comum)", () => {
  it("cadastra usuário comum", () => {
    const adminHomePage = new AdminHomePage();
    const registerUserPage = new RegisterUserPage();
    const usersListPage = new UsersListPage();
    const newUser = {
      nome: "Usuário Comum Teste",
      email: uniqueEmail("comum.teste"),
      password: DEFAULT_PASSWORD,
      administrador: false,
    };

    createAdminUser().then((adminUser) => {
      authenticateViaApi(adminUser);
      cy.url().should("include", "/admin/home");

      adminHomePage.openUserRegister();
      registerUserPage.register(newUser);

      cy.url().should("include", "/admin/listarusuarios");
      verifyUserRowVisible(usersListPage, newUser.email, {
        nome: newUser.nome,
      });
    });
  });
});
