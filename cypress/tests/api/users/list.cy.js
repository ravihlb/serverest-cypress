import UsersApi from "../../../api/UsersApi";
import { buildUserPayload, uniqueEmail } from "../../../support/data/users";
import { createAdminUser } from "../../../support/helpers/admin-helper";

describe("API - Usuários - Listar", () => {
  const usersApi = new UsersApi();

  it("lista usuários e filtra por e-mail", () => {
    createAdminUser().then((adminUser) => {
      usersApi.list().then((listResponse) => {
        expect(listResponse.status).to.eq(200);
        expect(listResponse.body.quantidade).to.be.at.least(1);
        expect(listResponse.body.usuarios).to.be.an("array");
        expect(
          listResponse.body.usuarios.some(
            (user) => user.email === adminUser.email,
          ),
        ).to.be.true;

        usersApi.list({ email: adminUser.email }).then((filteredResponse) => {
          expect(filteredResponse.status).to.eq(200);
          expect(filteredResponse.body.quantidade).to.eq(1);
          expect(filteredResponse.body.usuarios[0].email).to.eq(adminUser.email);
        });
      });
    });
  });
});
