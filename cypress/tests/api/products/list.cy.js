import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import {
  buildProductPayload,
  uniqueProductName,
} from "../../../support/data/products";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";

describe("API - Produtos - Listar", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();

  it("lista produtos cadastrados e filtra por nome", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Teste Listagem"),
      preco: 350,
      descricao: "Descrição do produto para listagem",
      quantidade: 15,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        const productId = createResponse.body._id;

        productsApi.list().then((listResponse) => {
          expect(listResponse.status).to.eq(200);
          expect(listResponse.body.quantidade).to.be.at.least(1);
          expect(
            listResponse.body.produtos.some(
              (product) => product._id === productId,
            ),
          ).to.be.true;

          productsApi
            .list({ nome: productPayload.nome })
            .then((filteredResponse) => {
              expect(filteredResponse.status).to.eq(200);
              expect(filteredResponse.body.produtos[0].nome).to.eq(
                productPayload.nome,
              );
              expect(filteredResponse.body.produtos[0].preco).to.eq(
                productPayload.preco,
              );
              expect(filteredResponse.body.produtos[0].descricao).to.eq(
                productPayload.descricao,
              );
              expect(filteredResponse.body.produtos[0].quantidade).to.eq(
                productPayload.quantidade,
              );
            });
        });
      });
    });
  });
});
