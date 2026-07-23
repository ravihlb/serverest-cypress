import UsersApi from "../../../api/UsersApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import UsersListPage from "../../../pages/UsersListPage";
import {
  buildUserPayload,
  DEFAULT_PASSWORD,
  uniqueEmail,
} from "../../../support/data/users";
import {
  verifySelfDeleteBlocked,
  verifyUserRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Excluir próprio usuário)", () => {
  it("impede exclusão do usuário logado", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();
    const usersApi = new UsersApi();
    const adminUser = buildUserPayload({
      nome: "Admin Próprio Teste",
      email: uniqueEmail("admin.proprio"),
      password: DEFAULT_PASSWORD,
      administrador: "true",
    });

    usersApi.create(adminUser).then((createResponse) => {
      const userId = createResponse.body._id;

      cy.visit("/");
      loginPage.login(adminUser.email, adminUser.password);
      cy.url().should("include", "/admin/home");
      adminHomePage.openUsersList();
      verifyUserRowVisible(usersListPage, adminUser.email);

      usersListPage.deleteUser(adminUser.email);

      verifySelfDeleteBlocked(usersListPage, adminUser.email, {
        userId,
        usersApi,
      });
    });
  });
});
