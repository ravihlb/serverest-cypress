import UsersApi from "../../../api/UsersApi";
import { buildUserPayload, uniqueEmail } from "../../../support/data/users";

describe("API - Usuários - Consultar por ID", () => {
  const usersApi = new UsersApi();

  const getUserResponseNotFound = "Usuário não encontrado";

  it("consulta usuário cadastrado por identificador", () => {
    const payload = {
      nome: "Usuário Consulta Teste",
      email: uniqueEmail("consulta.teste"),
      password: "teste",
      administrador: "false",
    };

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi.getById(userId).then((getResponse) => {
        expect(getResponse.status).to.eq(200);
        expect(getResponse.body.nome).to.eq(payload.nome);
        expect(getResponse.body.email).to.eq(payload.email);
        expect(getResponse.body.password).to.eq(payload.password);
        expect(getResponse.body.administrador).to.eq(payload.administrador);
        expect(getResponse.body._id).to.eq(userId);
      });
    });
  });

  it("rejeita consulta com identificador inexistente", () => {
    const payload = buildUserPayload({
      nome: "Usuário Consulta Inexistente",
      administrador: "false",
    });

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi.delete(userId).then(() => {
        usersApi
          .getById(userId, { failOnStatusCode: false })
          .then((response) => {
            expect(response.status).to.eq(400);
            expect(response.body.message).to.eq(getUserResponseNotFound);
          });
      });
    });
  });
});
