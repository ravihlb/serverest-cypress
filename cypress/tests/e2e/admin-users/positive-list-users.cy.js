import AdminHomePage from "../../../pages/AdminHomePage";
import UsersListPage from "../../../pages/UsersListPage";
import { createAdminUser } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import { verifyUserRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Usuários (Listar)", () => {
  it("lista usuários cadastrados", () => {
    const adminHomePage = new AdminHomePage();
    const usersListPage = new UsersListPage();

    createAdminUser({ nome: "Admin Listagem" }).then((adminUser) => {
      authenticateViaApi(adminUser);
      cy.url().should("include", "/admin/home");

      adminHomePage.openUsersList();

      cy.url().should("include", "/admin/listarusuarios");
      verifyUserRowVisible(usersListPage, adminUser.email, {
        nome: adminUser.nome,
      });
    });
  });
});
