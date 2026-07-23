import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import {
  buildProductPayload,
  uniqueProductName,
} from "../../../support/data/products";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";

describe("API - Produtos - Consultar por ID", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();

  const getProductResponseNotFound = "Produto não encontrado";

  it("consulta produto cadastrado por identificador", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Consulta Teste"),
      preco: 299,
      descricao: "Descrição para consulta por ID",
      quantidade: 8,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi.getById(productId).then((getResponse) => {
          expect(getResponse.status).to.eq(200);
          expect(getResponse.body.nome).to.eq(productPayload.nome);
          expect(getResponse.body.preco).to.eq(productPayload.preco);
          expect(getResponse.body.descricao).to.eq(productPayload.descricao);
          expect(getResponse.body.quantidade).to.eq(productPayload.quantidade);
          expect(getResponse.body._id).to.eq(productId);
        });
      });
    });
  });

  it("rejeita consulta com identificador inexistente", () => {
    const productPayload = buildProductPayload({
      preco: 199,
      descricao: "Produto para consulta inexistente",
      quantidade: 3,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi.delete(token, productId).then(() => {
          productsApi
            .getById(productId, { failOnStatusCode: false })
            .then((response) => {
              expect(response.status).to.eq(400);
              expect(response.body.message).to.eq(getProductResponseNotFound);
            });
        });
      });
    });
  });
});
