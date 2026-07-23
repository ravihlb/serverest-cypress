import UsersApi from "../../../api/UsersApi";
import { ADMIN_EMAIL } from "../../../support/data/users";

describe("API - Usuários - Listar", () => {
  const usersApi = new UsersApi();

  it("lista usuários e filtra por e-mail", () => {
    const referenceEmail = ADMIN_EMAIL;

    usersApi.list().then((listResponse) => {
      expect(listResponse.status).to.eq(200);
      expect(listResponse.body.quantidade).to.be.at.least(1);
      expect(listResponse.body.usuarios).to.be.an("array");
      expect(
        listResponse.body.usuarios.some(
          (user) => user.email === referenceEmail,
        ),
      ).to.be.true;

      usersApi.list({ email: referenceEmail }).then((filteredResponse) => {
        expect(filteredResponse.status).to.eq(200);
        expect(filteredResponse.body.quantidade).to.eq(1);
        expect(filteredResponse.body.usuarios[0].email).to.eq(referenceEmail);
      });
    });
  });
});
