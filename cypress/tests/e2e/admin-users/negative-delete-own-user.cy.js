import UsersApi from "../../../api/UsersApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import UsersListPage from "../../../pages/UsersListPage";
import { buildAdminPayload } from "../../../support/data/users";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import {
  verifySelfDeleteBlocked,
  verifyUserRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Excluir próprio usuário)", () => {
  it("impede exclusão do usuário logado", () => {
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();
    const usersApi = new UsersApi();
    const adminUser = buildAdminPayload({ nome: "Admin Próprio Teste" });

    usersApi.create(adminUser).then((createResponse) => {
      const userId = createResponse.body._id;

      authenticateViaApi(adminUser);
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
