import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildCartPayload,
  buildCartProduct,
  SEED_PRODUCT_ID,
} from "../../../support/data/carts";
import { uniqueEmail } from "../../../support/data/users";

describe("API - Usuários - Excluir", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();

  const deleteUserResponseSuccess = "Registro excluído com sucesso";
  const getUserResponseNotFound = "Usuário não encontrado";
  const deleteUserResponseWithCart =
    "Não é permitido excluir usuário com carrinho cadastrado";
  const deleteUserResponseNoRecord = "Nenhum registro excluído";

  it("exclui usuário cadastrado com sucesso", () => {
    const payload = {
      nome: "Usuário Para Excluir",
      email: uniqueEmail("excluir.teste"),
      password: "teste",
      administrador: "false",
    };

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi.delete(userId).then((deleteResponse) => {
        expect(deleteResponse.status).to.eq(200);
        expect(deleteResponse.body.message).to.eq(deleteUserResponseSuccess);

        usersApi
          .getById(userId, { failOnStatusCode: false })
          .then((getResponse) => {
            expect(getResponse.status).to.eq(400);
            expect(getResponse.body.message).to.eq(getUserResponseNotFound);
          });
      });
    });
  });

  it("rejeita exclusão de usuário com carrinho cadastrado", () => {
    const payload = {
      nome: "Usuário Com Carrinho",
      email: uniqueEmail("carrinho.exclusao"),
      password: "teste",
      administrador: "false",
    };
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 1),
    ]);

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      loginApi.login(payload.email, payload.password).then((loginResponse) => {
        const token = loginResponse.body.authorization;

        cartsApi.create(token, cartPayload).then((cartResponse) => {
          expect(cartResponse.status).to.eq(201);

          usersApi
            .delete(userId, { failOnStatusCode: false })
            .then((deleteResponse) => {
              expect(deleteResponse.status).to.eq(400);
              expect(deleteResponse.body.message).to.eq(
                deleteUserResponseWithCart,
              );
              expect(deleteResponse.body.idCarrinho).to.be.a("string");

              usersApi.getById(userId).then((getResponse) => {
                expect(getResponse.status).to.eq(200);
              });
            });
        });
      });
    });
  });

  it("rejeita exclusão com identificador inexistente", () => {
    const payload = {
      nome: "Usuário Exclusão Inexistente",
      email: uniqueEmail("excluir.inexistente"),
      password: "teste",
      administrador: "false",
    };

    usersApi.create(payload).then((createResponse) => {
      const userId = createResponse.body._id;

      usersApi.delete(userId).then(() => {
        usersApi
          .delete(userId, { failOnStatusCode: false })
          .then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.message).to.eq(deleteUserResponseNoRecord);

            usersApi
              .getById(userId, { failOnStatusCode: false })
              .then((getResponse) => {
                expect(getResponse.status).to.eq(400);
                expect(getResponse.body.message).to.eq(getUserResponseNotFound);
              });
          });
      });
    });
  });
});
