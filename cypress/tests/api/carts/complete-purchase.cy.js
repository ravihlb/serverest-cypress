import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildCartPayload,
  buildCartProduct,
  SEED_PRODUCT_ID,
} from "../../../support/data/carts";
import { buildUserPayload } from "../../../support/data/users";

describe("API - Carrinhos - Concluir Compra", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();
  const productsApi = new ProductsApi();

  const completePurchaseResponseSuccess = "Registro excluído com sucesso";

  it("conclui compra e reduz estoque do produto", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Concluir Compra",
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

          productsApi.getById(SEED_PRODUCT_ID).then((productBeforeResponse) => {
            const stockBefore = productBeforeResponse.body.quantidade;

            cartsApi.create(token, cartPayload).then((createCartResponse) => {
              const cartId = createCartResponse.body._id;

              cartsApi.completePurchase(token).then((completeResponse) => {
                expect(completeResponse.status).to.eq(200);
                expect(completeResponse.body.message).to.eq(
                  completePurchaseResponseSuccess,
                );

                cartsApi
                  .getById(cartId, { failOnStatusCode: false })
                  .then((getCartResponse) => {
                    expect(getCartResponse.status).to.eq(400);

                    productsApi
                      .getById(SEED_PRODUCT_ID)
                      .then((productAfterResponse) => {
                        expect(productAfterResponse.body.quantidade).to.eq(
                          stockBefore - 1,
                        );
                      });
                  });
              });
            });
          });
        });
    });
  });
});
