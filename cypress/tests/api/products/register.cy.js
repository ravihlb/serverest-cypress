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

describe("API - Produtos - Cadastrar", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();
  const usersApi = new UsersApi();

  const createProductResponseSuccess = "Cadastro realizado com sucesso";
  const createProductResponseAdminOnly = "Rota exclusiva para administradores";

  it("cadastra produto com todos os campos obrigatórios", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Teste Positivo"),
      preco: 520,
      descricao: "Descrição do produto teste",
      quantidade: 10,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        expect(createResponse.status).to.eq(201);
        expect(createResponse.body.message).to.eq(createProductResponseSuccess);
        expect(createResponse.body._id).to.be.a("string");

        productsApi.list({ nome: productPayload.nome }).then((listResponse) => {
          expect(listResponse.status).to.eq(200);
          expect(listResponse.body.produtos[0].nome).to.eq(productPayload.nome);
          expect(listResponse.body.produtos[0].preco).to.eq(
            productPayload.preco,
          );
          expect(listResponse.body.produtos[0].descricao).to.eq(
            productPayload.descricao,
          );
          expect(listResponse.body.produtos[0].quantidade).to.eq(
            productPayload.quantidade,
          );
        });
      });
    });
  });

  it("rejeita cadastro sem nome", () => {
    const { nome: _nome, ...productPayload } = buildProductPayload({
      nome: uniqueProductName("Produto Teste Negativo"),
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi
        .create(token, productPayload, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
        });
    });
  });

  it("rejeita cadastro sem preço", () => {
    const { preco: _preco, ...productPayload } = buildProductPayload({
      nome: uniqueProductName("Produto Teste Negativo"),
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi
        .create(token, productPayload, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
        });
    });
  });

  it("rejeita cadastro sem descrição", () => {
    const { descricao: _descricao, ...productPayload } = buildProductPayload({
      nome: uniqueProductName("Produto Teste Negativo"),
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi
        .create(token, productPayload, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
        });
    });
  });

  it("rejeita cadastro sem quantidade", () => {
    const { quantidade: _quantidade, ...productPayload } = buildProductPayload({
      nome: uniqueProductName("Produto Teste Negativo"),
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi
        .create(token, productPayload, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
        });
    });
  });

  it("rejeita cadastro com token de usuário não administrador", () => {
    const userPayload = buildUserPayload({
      nome: "Usuário Comum Produto",
      administrador: "false",
    });
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Sem Permissão"),
      preco: 100,
      descricao: "Teste de permissão",
      quantidade: 5,
    });

    usersApi.create(userPayload).then(() => {
      loginApi
        .login(userPayload.email, userPayload.password)
        .then((loginResponse) => {
          const token = loginResponse.body.authorization;

          productsApi
            .create(token, productPayload, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(403);
              expect(response.body.message).to.eq(
                createProductResponseAdminOnly,
              );
            });
        });
    });
  });

  it("rejeita cadastro sem token de autorização", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Sem Token"),
      preco: 100,
      descricao: "Teste sem autenticação",
      quantidade: 5,
    });

    productsApi
      .create(null, productPayload, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
      });
  });
});
