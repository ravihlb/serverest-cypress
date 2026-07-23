import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import UsersApi from "../../../api/UsersApi";
import { buildUserPayload } from "../../../support/data/users";

describe("API - Carrinhos - Concluir e Cancelar Compra (Negativo)", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();

  const cartResponseNotFound = "Não foi encontrado carrinho para esse usuário";

  it("informa ausência de carrinho ao concluir compra", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Sem Carrinho Concluir",
      administrador: "false",
    });

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi.completePurchase(token).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.message).to.eq(cartResponseNotFound);
          });
        });
    });
  });

  it("informa ausência de carrinho ao cancelar compra", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Sem Carrinho Cancelar",
      administrador: "false",
    });

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi.cancelPurchase(token).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.message).to.eq(cartResponseNotFound);
          });
        });
    });
  });

  it("rejeita concluir compra sem token", () => {
    cartsApi
      .completePurchase(null, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
      });
  });

  it("rejeita cancelar compra sem token", () => {
    cartsApi
      .cancelPurchase(null, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
      });
  });
});
