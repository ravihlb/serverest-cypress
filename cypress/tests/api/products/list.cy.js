import ProductsApi from "../../../api/ProductsApi";
import {
  buildProductPayload,
  uniqueProductName,
} from "../../../support/data/products";
import { loginAsAdmin } from "../../../support/helpers/admin-helper";

describe("API - Produtos - Listar", () => {
  const productsApi = new ProductsApi();

  it("lista produtos cadastrados e filtra por nome", () => {
    const productPayload = buildProductPayload({
      nome: uniqueProductName("Produto Teste Listagem"),
      preco: 350,
      descricao: "Descrição do produto para listagem",
      quantidade: 15,
    });

    loginAsAdmin().then(({ token }) => {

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
