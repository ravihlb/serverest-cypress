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

describe("API - Carrinhos - Criar", () => {
  const usersApi = new UsersApi();
  const loginApi = new LoginApi();
  const cartsApi = new CartsApi();

  const createCartResponseSuccess = "Cadastro realizado com sucesso";
  const createCartResponseDuplicateProduct =
    "Não é permitido possuir produto duplicado";
  const createCartResponseInsufficientStock =
    "Produto não possui quantidade suficiente";
  const createCartResponseMultipleCarts =
    "Não é permitido ter mais de 1 carrinho";

  it("cria carrinho com produto e quantidade válidos", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Carrinho Teste",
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
            expect(createCartResponse.status).to.eq(201);
            expect(createCartResponse.body.message).to.eq(
              createCartResponseSuccess,
            );
            expect(createCartResponse.body._id).to.be.a("string");

            const cartId = createCartResponse.body._id;

            cartsApi.getById(cartId).then((getResponse) => {
              expect(getResponse.status).to.eq(200);
              expect(getResponse.body.produtos).to.have.length(1);
              expect(getResponse.body.produtos[0].idProduto).to.eq(
                SEED_PRODUCT_ID,
              );
              expect(getResponse.body.produtos[0].quantidade).to.eq(2);
              expect(getResponse.body.produtos[0].precoUnitario).to.eq(
                SEED_PRODUCT_UNIT_PRICE,
              );
              expect(getResponse.body.precoTotal).to.eq(
                SEED_PRODUCT_UNIT_PRICE * 2,
              );
              expect(getResponse.body.idUsuario).to.eq(userId);
            });
          });
        });
    });
  });

  it("rejeita carrinho com produto duplicado", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Duplicado",
      administrador: "false",
    });
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 1),
      buildCartProduct(SEED_PRODUCT_ID, 1),
    ]);

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi
            .create(token, cartPayload, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(400);
              expect(response.body.message).to.eq(
                createCartResponseDuplicateProduct,
              );
              expect(response.body.idProdutosDuplicados).to.include(
                SEED_PRODUCT_ID,
              );
            });
        });
    });
  });

  it("rejeita carrinho com estoque insuficiente", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Estoque",
      administrador: "false",
    });
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 99999),
    ]);

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi
            .create(token, cartPayload, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(400);
              expect(response.body.message).to.eq(
                createCartResponseInsufficientStock,
              );
            });
        });
    });
  });

  it("rejeita segundo carrinho para o mesmo usuário", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Um Carrinho",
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

          cartsApi.create(token, cartPayload).then((firstCartResponse) => {
            expect(firstCartResponse.status).to.eq(201);

            cartsApi
              .create(token, cartPayload, { failOnStatusCode: false })
              .then((secondCartResponse) => {
                expect(secondCartResponse.status).to.eq(400);
                expect(secondCartResponse.body.message).to.eq(
                  createCartResponseMultipleCarts,
                );
              });
          });
        });
    });
  });

  it("rejeita criação de carrinho sem token", () => {
    const cartPayload = buildCartPayload([
      buildCartProduct(SEED_PRODUCT_ID, 1),
    ]);

    cartsApi
      .create(null, cartPayload, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
      });
  });

  it("rejeita criação de carrinho sem lista de produtos", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Sem Produtos",
      administrador: "false",
    });

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          cartsApi
            .create(token, {}, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(400);
            });
        });
    });
  });
});
