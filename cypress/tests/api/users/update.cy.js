import UsersApi from "../../../api/UsersApi";
import { buildUserPayload, uniqueEmail } from "../../../support/data/users";

describe("API - Usuários - Atualizar", () => {
  const usersApi = new UsersApi();

  const updateUserResponseSuccess = "Registro alterado com sucesso";
  const updateUserResponseDuplicateEmail = "Este email já está sendo usado";

  it("atualiza usuário cadastrado com sucesso", () => {
    const originalPayload = buildUserPayload({
      nome: "Usuário Atualização Teste",
      email: uniqueEmail("atualizar.teste"),
      administrador: "false",
    });
    const updatedPayload = {
      nome: "Usuário Atualizado",
      email: originalPayload.email,
      password: "nova_senha",
      administrador: "true",
    };

    usersApi.create(originalPayload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi.update(userId, updatedPayload).then((updateResponse) => {
        expect(updateResponse.status).to.eq(200);
        expect(updateResponse.body.message).to.eq(updateUserResponseSuccess);

        usersApi.getById(userId).then((getResponse) => {
          expect(getResponse.status).to.eq(200);
          expect(getResponse.body.nome).to.eq(updatedPayload.nome);
          expect(getResponse.body.password).to.eq(updatedPayload.password);
          expect(getResponse.body.administrador).to.eq(
            updatedPayload.administrador,
          );
        });
      });
    });
  });

  it("rejeita atualização com e-mail duplicado", () => {
    const existingUser = buildUserPayload({
      email: uniqueEmail("existente"),
    });
    const payload = buildUserPayload({
      nome: "Usuário Update Negativo",
      email: uniqueEmail("update.negativo"),
      administrador: "false",
    });
    const duplicateEmailPayload = {
      nome: "Usuário Update Negativo",
      email: existingUser.email,
      password: existingUser.password,
      administrador: "false",
    };

    usersApi.create(existingUser).then(() => {
      usersApi.create(payload).then((createResponse) => {
        const userId = createResponse.body._id;

        usersApi
          .update(userId, duplicateEmailPayload, { failOnStatusCode: false })
          .then((response) => {
            expect(response.status).to.eq(400);
            expect(response.body.message).to.eq(updateUserResponseDuplicateEmail);
          });
      });
    });
  });

  it("rejeita atualização sem nome", () => {
    const payload = buildUserPayload({
      nome: "Usuário Update Negativo Sem Nome",
      email: uniqueEmail("update.negativo.sem.nome"),
      administrador: "false",
    });
    const invalidPayload = {
      email: payload.email,
      password: payload.password,
      administrador: payload.administrador,
    };

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi
        .update(userId, invalidPayload, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
        });
    });
  });

  it("rejeita atualização com identificador inexistente e corpo inválido", () => {
    const invalidId = "idInexistente123456";
    const invalidPayload = {
      nome: "Usuário Novo",
      email: "email.invalido",
      password: "teste",
      administrador: "false",
    };

    usersApi
      .update(invalidId, invalidPayload, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(400);
      });
  });
});
