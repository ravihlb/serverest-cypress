import AdminHomePage from "../../../pages/AdminHomePage";
import ProductsListPage from "../../../pages/ProductsListPage";
import RegisterProductPage from "../../../pages/RegisterProductPage";
import { buildProductPayload } from "../../../support/data/products";
import { createAdminUser } from "../../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../../support/helpers/auth-helper";
import { verifyProductRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Produtos (Cadastrar)", () => {
  it("cadastra produto", () => {
    const adminHomePage = new AdminHomePage();
    const registerProductPage = new RegisterProductPage();
    const productsListPage = new ProductsListPage();
    const product = buildProductPayload({
      preco: 520,
      descricao: "Descrição do produto teste",
      quantidade: 10,
    });

    createAdminUser().then((adminUser) => {
      authenticateViaApi(adminUser);
      cy.url().should("include", "/admin/home");

      adminHomePage.openProductRegister();
      registerProductPage.register(product);

      cy.url().should("include", "/admin/listarprodutos");
      verifyProductRowVisible(productsListPage, product.nome);
    });
  });
});
