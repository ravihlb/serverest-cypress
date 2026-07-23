import UsersApi from "../../../api/UsersApi";
import { buildUserPayload, uniqueEmail } from "../../../support/data/users";

describe("API - Usuários - Cadastrar", () => {
  const usersApi = new UsersApi();

  const createUserResponseSuccess = "Cadastro realizado com sucesso";
  const createUserResponseDuplicateEmail = "Este email já está sendo usado";

  it("cadastra usuário administrador com sucesso", () => {
    const payload = buildUserPayload({
      nome: "Usuário Admin Teste",
      email: uniqueEmail("admin.teste"),
      administrador: "true",
    });

    usersApi.create(payload).then((createResponse) => {
      expect(createResponse.status).to.eq(201);
      expect(createResponse.body.message).to.eq(createUserResponseSuccess);
      expect(createResponse.body._id).to.be.a("string");

      usersApi.list({ email: payload.email }).then((listResponse) => {
        expect(listResponse.status).to.eq(200);
        expect(listResponse.body.quantidade).to.eq(1);
        expect(listResponse.body.usuarios[0].administrador).to.eq("true");
      });
    });
  });

  it("cadastra usuário comum com sucesso", () => {
    const payload = buildUserPayload({
      nome: "Usuário Comum Teste",
      email: uniqueEmail("comum.teste"),
      administrador: "false",
    });

    usersApi.create(payload).then((createResponse) => {
      expect(createResponse.status).to.eq(201);
      expect(createResponse.body.message).to.eq(createUserResponseSuccess);
      expect(createResponse.body._id).to.be.a("string");

      usersApi.list({ email: payload.email }).then((listResponse) => {
        expect(listResponse.status).to.eq(200);
        expect(listResponse.body.quantidade).to.eq(1);
        expect(listResponse.body.usuarios[0].administrador).to.eq("false");
      });
    });
  });

  it("rejeita cadastro com e-mail duplicado", () => {
    const payload = buildUserPayload({
      email: uniqueEmail("duplicado"),
    });

    usersApi.create(payload).then(() => {
      usersApi.create(payload, { failOnStatusCode: false }).then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.message).to.eq(createUserResponseDuplicateEmail);
      });
    });
  });

  it("rejeita cadastro sem nome", () => {
    const payload = {
      email: uniqueEmail("negativo.teste"),
      password: "teste",
      administrador: "false",
    };

    usersApi.create(payload, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita cadastro sem e-mail", () => {
    const payload = {
      nome: "Usuário Teste Negativo",
      password: "teste",
      administrador: "false",
    };

    usersApi.create(payload, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita cadastro sem senha", () => {
    const email = uniqueEmail("negativo.teste");
    const payload = {
      nome: "Usuário Teste Negativo",
      email,
      administrador: "false",
    };

    usersApi.create(payload, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita cadastro sem flag de administrador", () => {
    const payload = {
      nome: "Usuário Teste Negativo",
      email: uniqueEmail("negativo.teste"),
      password: "teste",
    };

    usersApi.create(payload, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });
});
