import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import UsersApi from "../../../api/UsersApi";
import {
  buildProductPayload,
  uniqueProductName,
} from "../../../support/data/products";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  buildUserPayload,
} from "../../../support/data/users";

describe("API - Produtos - Atualizar", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();
  const usersApi = new UsersApi();

  const updateProductResponseSuccess = "Registro alterado com sucesso";
  const updateProductResponseAdminOnly = "Rota exclusiva para administradores";

  it("atualiza produto cadastrado com sucesso", () => {
    const originalPayload = buildProductPayload({
      nome: uniqueProductName("Produto Atualização Teste"),
      preco: 150,
      descricao: "Descrição original",
      quantidade: 20,
    });
    const updatedPayload = buildProductPayload({
      nome: uniqueProductName("Produto Atualizado"),
      preco: 175,
      descricao: "Descrição atualizada",
      quantidade: 25,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, originalPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi
          .update(token, productId, updatedPayload)
          .then((updateResponse) => {
            expect(updateResponse.status).to.eq(200);
            expect(updateResponse.body.message).to.eq(
              updateProductResponseSuccess,
            );

            productsApi.getById(productId).then((getResponse) => {
              expect(getResponse.status).to.eq(200);
              expect(getResponse.body.nome).to.eq(updatedPayload.nome);
              expect(getResponse.body.preco).to.eq(updatedPayload.preco);
              expect(getResponse.body.descricao).to.eq(
                updatedPayload.descricao,
              );
              expect(getResponse.body.quantidade).to.eq(
                updatedPayload.quantidade,
              );
            });
          });
      });
    });
  });

  it("rejeita atualização sem nome", () => {
    const originalPayload = buildProductPayload({
      nome: uniqueProductName("Produto Update Sem Nome"),
      preco: 200,
      descricao: "Descrição original",
      quantidade: 12,
    });
    const { nome: _nome, ...invalidPayload } = originalPayload;

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, originalPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi
          .update(token, productId, invalidPayload, { failOnStatusCode: false })
          .then((response) => {
            expect(response.status).to.eq(400);
          });
      });
    });
  });

  it("rejeita atualização com token de usuário não administrador", () => {
    const originalPayload = buildProductPayload({
      nome: uniqueProductName("Produto Update Sem Permissão"),
      preco: 200,
      descricao: "Descrição original",
      quantidade: 12,
    });
    const updatedPayload = buildProductPayload({
      nome: uniqueProductName("Produto Alterado Sem Permissão"),
      preco: 250,
      descricao: "Tentativa sem admin",
      quantidade: 12,
    });
    const userPayload = buildUserPayload({
      nome: "Usuário Comum Update",
      administrador: "false",
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((adminLoginResponse) => {
      const adminToken = adminLoginResponse.body.authorization;

      productsApi.create(adminToken, originalPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        usersApi.create(userPayload).then(() => {
          loginApi
            .login(userPayload.email, userPayload.password)
            .then((userLoginResponse) => {
              const userToken = userLoginResponse.body.authorization;

              productsApi
                .update(userToken, productId, updatedPayload, {
                  failOnStatusCode: false,
                })
                .then((response) => {
                  expect(response.status).to.eq(403);
                  expect(response.body.message).to.eq(
                    updateProductResponseAdminOnly,
                  );
                });
            });
        });
      });
    });
  });

  it("rejeita atualização sem token de autorização", () => {
    const originalPayload = buildProductPayload({
      nome: uniqueProductName("Produto Update Sem Token"),
      preco: 200,
      descricao: "Descrição original",
      quantidade: 12,
    });
    const updatedPayload = buildProductPayload({
      nome: uniqueProductName("Produto Atualizado Sem Token"),
      preco: 250,
      descricao: "Tentativa sem token",
      quantidade: 12,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, originalPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi
          .update(null, productId, updatedPayload, { failOnStatusCode: false })
          .then((response) => {
            expect(response.status).to.eq(401);
          });
      });
    });
  });
});
