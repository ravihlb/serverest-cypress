import LoginApi from "../../../api/LoginApi";
import ProductsApi from "../../../api/ProductsApi";
import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import ProductsListPage from "../../../pages/ProductsListPage";
import { buildProductPayload } from "../../../support/data/products";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";
import {
  verifyProductRowNotExist,
  verifyProductRowVisible,
} from "../../../support/helpers/list-helper";

describe("E2E - Produtos (Listar e excluir)", () => {
  it("lista e exclui produto cadastrado via API", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const productsListPage = new ProductsListPage();
    const loginApi = new LoginApi();
    const productsApi = new ProductsApi();
    const product = buildProductPayload({
      preco: 280,
      descricao: "Descrição do produto para exclusão",
      quantidade: 5,
    });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((response) => {
      productsApi.create(response.body.authorization, product).then(() => {
        cy.visit("/");
        loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        cy.url().should("include", "/admin/home");
        adminHomePage.openProductsList();
        verifyProductRowVisible(productsListPage, product.nome);

        productsListPage.deleteProduct(product.nome);

        verifyProductRowNotExist(productsListPage, product.nome);
      });
    });
  });
});
