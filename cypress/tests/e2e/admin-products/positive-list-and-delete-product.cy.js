import ProductsApi from "../../../api/ProductsApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import ProductsListPage from "../../../pages/ProductsListPage";
import { buildProductPayload } from "../../../support/data/products";
import { loginAsAdmin } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import {
  verifyProductRowNotExist,
  verifyProductRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Produtos (Listar e excluir)", () => {
  it("lista e exclui produto cadastrado via API", () => {
    const adminHomePage = new AdminHomePage();
    const productsListPage = new ProductsListPage();
    const productsApi = new ProductsApi();
    const product = buildProductPayload({
      preco: 280,
      descricao: "Descrição do produto para exclusão",
      quantidade: 5,
    });

    loginAsAdmin().then(({ adminUser, token }) => {
      productsApi.create(token, product).then(() => {
        authenticateViaApi(adminUser, token);
        cy.url().should("include", "/admin/home");
        adminHomePage.openProductsList();
        verifyProductRowVisible(productsListPage, product.nome);

        productsListPage.deleteProduct(product.nome);

        verifyProductRowNotExist(productsListPage, product.nome);
      });
    });
  });
});
