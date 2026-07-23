import ProductsApi from "../../../api/ProductsApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import ProductsListPage from "../../../pages/ProductsListPage";
import { buildProductPayload } from "../../../support/data/products";
import { loginAsAdmin } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import { verifyProductRowDetails } from "../../../support/helpers/list-helper";

describe("E2E - Produtos (Listar)", () => {
  it("lista produto cadastrado via API", () => {
    const adminHomePage = new AdminHomePage();
    const productsListPage = new ProductsListPage();
    const productsApi = new ProductsApi();
    const product = buildProductPayload({
      preco: 350,
      descricao: "Descrição do produto para listagem",
      quantidade: 15,
    });

    loginAsAdmin().then(({ adminUser, token }) => {
      productsApi.create(token, product).then(() => {
        authenticateViaApi(adminUser, token);
        cy.url().should("include", "/admin/home");

        adminHomePage.openProductsList();

        cy.url().should("include", "/admin/listarprodutos");
        verifyProductRowDetails(productsListPage, product);
      });
    });
  });
});
