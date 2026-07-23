import LoginPage from "../../../pages/LoginPage";
import AdminHomePage from "../../../pages/AdminHomePage";
import UsersListPage from "../../../pages/UsersListPage";
import UsersApi from "../../../api/UsersApi";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  buildUserPayload,
  uniqueEmail,
} from "../../../support/data/users";
import {
  verifyUserRowNotExist,
  verifyUserRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Excluir)", () => {
  it("exclui usuário cadastrado", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();
    const usersApi = new UsersApi();
    const targetUser = buildUserPayload({
      nome: "Usuário Para Excluir",
      email: uniqueEmail("excluir.teste"),
      administrador: "false",
    });

    usersApi.create(targetUser).then(() => {
      cy.visit("/");
      loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
      cy.url().should("include", "/admin/home");
      adminHomePage.openUsersList();
      verifyUserRowVisible(usersListPage, targetUser.email);

      usersListPage.deleteUser(targetUser.email);

      verifyUserRowNotExist(usersListPage, targetUser.email);
    });
  });
});
