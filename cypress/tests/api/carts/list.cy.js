import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildCartPayload,
  buildCartProduct,
  SEED_PRODUCT_ID,
} from "../../../support/data/carts";
import { buildUserPayload } from "../../../support/data/users";

describe("API - Carrinhos - Listar", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();

  it("lista carrinhos cadastrados e filtra por usuário", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Lista Carrinho",
      administrador: "false",
    });
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 1),
    ]);

    usersApi.create(userPayload).then((createUserResponse) => {
      const userId = createUserResponse.body._id;

      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi.create(token, cartPayload).then((createCartResponse) => {
            const cartId = createCartResponse.body._id;

            cartsApi.list().then((listResponse) => {
              expect(listResponse.status).to.eq(200);
              expect(listResponse.body.quantidade).to.be.at.least(1);
              expect(
                listResponse.body.carrinhos.some((cart) => cart._id === cartId),
              ).to.be.true;

              cartsApi.list({ idUsuario: userId }).then((filteredResponse) => {
                expect(filteredResponse.status).to.eq(200);
                expect(filteredResponse.body.carrinhos[0].idUsuario).to.eq(
                  userId,
                );
              });
            });
          });
        });
    });
  });
});
