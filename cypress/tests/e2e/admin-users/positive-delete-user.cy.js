import UsersApi from "../../../api/UsersApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import UsersListPage from "../../../pages/UsersListPage";
import { buildUserPayload, uniqueEmail } from "../../../support/data/users";
import { createAdminUser } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import {
  verifyUserRowNotExist,
  verifyUserRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Excluir)", () => {
  it("exclui usuário cadastrado", () => {
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();
    const usersApi = new UsersApi();
    const targetUser = buildUserPayload({
      nome: "Usuário Para Excluir",
      email: uniqueEmail("excluir.teste"),
      administrador: "false",
    });

    usersApi.create(targetUser).then(() => {
      createAdminUser().then((adminUser) => {
        authenticateViaApi(adminUser);
        cy.url().should("include", "/admin/home");
        adminHomePage.openUsersList();
        verifyUserRowVisible(usersListPage, targetUser.email);

        usersListPage.deleteUser(targetUser.email);

        verifyUserRowNotExist(usersListPage, targetUser.email);
      });
    });
  });
});
