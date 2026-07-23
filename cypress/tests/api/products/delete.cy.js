import CartsApi from "../../../api/CartsApi";
import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildCartPayload,
  buildCartProduct,
  SEED_PRODUCT_ID,
} from "../../../support/data/carts";
import {
  buildProductPayload,
  uniqueProductName,
} from "../../../support/data/products";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  uniqueEmail,
} from "../../../support/data/users";

describe("API - Produtos - Excluir", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();
  const usersApi = new UsersApi();
  const cartsApi = new CartsApi();

  const deleteProductResponseSuccess = "Registro excluído com sucesso";
  const getProductResponseNotFound = "Produto não encontrado";
  const deleteProductResponseWithCart =
    "Não é permitido excluir produto que faz parte de carrinho";
  const deleteProductResponseNoRecord = "Nenhum registro excluído";

  it("exclui produto cadastrado com sucesso", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Teste Exclusão"),
      preco: 280,
      descricao: "Descrição do produto para exclusão",
      quantidade: 5,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi.delete(token, productId).then((deleteResponse) => {
          expect(deleteResponse.status).to.eq(200);
          expect(deleteResponse.body.message).to.eq(
            deleteProductResponseSuccess,
          );

          productsApi
            .getById(productId, { failOnStatusCode: false })
            .then((getResponse) => {
              expect(getResponse.status).to.eq(400);
              expect(getResponse.body.message).to.eq(
                getProductResponseNotFound,
              );
            });
        });
      });
    });
  });

  it("rejeita exclusão de produto associado a carrinho", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Com Carrinho"),
      preco: 100,
      descricao: "Produto para teste de exclusão negativa",
      quantidade: 10,
    });
    const userPayload = {
      nome: "Usuário Carrinho Produto",
      email: uniqueEmail("carrinho.produto"),
      password: "teste",
      administrador: "false",
    };

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((adminLoginResponse) => {
      const adminToken = adminLoginResponse.body.authorization;

      productsApi.create(adminToken, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        usersApi.create(userPayload).then(() => {
          loginApi
            .login(userPayload.email, userPayload.password)
            .then((userLoginResponse) => {
              const userToken = userLoginResponse.body.authorization;
              const cartWithProduct = buildCartPayload([
                buildCartProduct(productId, 1),
              ]);

              cartsApi
                .create(userToken, cartWithProduct)
                .then((cartResponse) => {
                  expect(cartResponse.status).to.eq(201);

                  productsApi
                    .delete(adminToken, productId, { failOnStatusCode: false })
                    .then((deleteResponse) => {
                      expect(deleteResponse.status).to.eq(400);
                      expect(deleteResponse.body.message).to.eq(
                        deleteProductResponseWithCart,
                      );
                      expect(deleteResponse.body.idCarrinhos).to.be.an("array")
                        .that.is.not.empty;

                      productsApi.getById(productId).then((getResponse) => {
                        expect(getResponse.status).to.eq(200);
                      });
                    });
                });
            });
        });
      });
    });
  });

  it("rejeita exclusão sem token de autorização", () => {
    const productId = SEED_PRODUCT_ID;

    productsApi
      .delete(null, productId, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
      });
  });

  it("rejeita exclusão com identificador inexistente", () => {
    const productPayload = buildProductPayload({
      preco: 199,
      descricao: "Produto para exclusão inexistente",
      quantidade: 3,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi.delete(token, productId).then(() => {
          productsApi
            .delete(token, productId, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(200);
              expect(response.body.message).to.eq(
                deleteProductResponseNoRecord,
              );

              productsApi
                .getById(productId, { failOnStatusCode: false })
                .then((getResponse) => {
                  expect(getResponse.status).to.eq(400);
                  expect(getResponse.body.message).to.eq(
                    getProductResponseNotFound,
                  );
                });
            });
        });
      });
    });
  });
});
