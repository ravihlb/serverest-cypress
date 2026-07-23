import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildCartPayload,
  buildCartProduct,
  SEED_PRODUCT_ID,
  SEED_PRODUCT_UNIT_PRICE,
} from "../../../support/data/carts";
import { buildUserPayload } from "../../../support/data/users";

describe("API - Carrinhos - Consultar por ID", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();

  const getCartResponseNotFound = "Carrinho não encontrado";

  it("consulta carrinho cadastrado por identificador", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Consulta Carrinho",
      administrador: "false",
    });
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 2),
    ]);

    usersApi.create(userPayload).then((createUserResponse) => {
      const userId = createUserResponse.body._id;

      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi.create(token, cartPayload).then((createCartResponse) => {
            const cartId = createCartResponse.body._id;

            cartsApi.getById(cartId).then((getResponse) => {
              expect(getResponse.status).to.eq(200);
              expect(getResponse.body.produtos[0].quantidade).to.eq(2);
              expect(getResponse.body.produtos[0].precoUnitario).to.eq(
                SEED_PRODUCT_UNIT_PRICE,
              );
              expect(getResponse.body.precoTotal).to.eq(
                SEED_PRODUCT_UNIT_PRICE * 2,
              );
              expect(getResponse.body.quantidadeTotal).to.eq(2);
              expect(getResponse.body.idUsuario).to.eq(userId);
            });
          });
        });
    });
  });

  it("rejeita consulta com identificador inexistente", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Carrinho Inexistente",
      administrador: "false",
    });
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 1),
    ]);

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi.create(token, cartPayload).then((createCartResponse) => {
            const cartId = createCartResponse.body._id;

            cartsApi.completePurchase(token).then(() => {
              cartsApi
                .getById(cartId, { failOnStatusCode: false })
                .then((response) => {
                  expect(response.status).to.eq(400);
                  expect(response.body.message).to.eq(getCartResponseNotFound);
                });
            });
          });
        });
    });
  });
});
