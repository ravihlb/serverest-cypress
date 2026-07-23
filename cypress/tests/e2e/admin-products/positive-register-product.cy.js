import LoginPage from "../../../pages/LoginPage";
import AdminHomePage from "../../../pages/AdminHomePage";
import RegisterProductPage from "../../../pages/RegisterProductPage";
import ProductsListPage from "../../../pages/ProductsListPage";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";
import { buildProductPayload } from "../../../support/data/products";
import { verifyProductRowVisible } from "../../../support/helpers/list-helper";

describe("E2E - Produtos (Cadastrar)", () => {
  it("cadastra produto", () => {
    const loginPage = new LoginPage();
    const adminHomePage = new AdminHomePage();
    const registerProductPage = new RegisterProductPage();
    const productsListPage = new ProductsListPage();
    const product = buildProductPayload({
      preco: 520,
      descricao: "Descrição do produto teste",
      quantidade: 10,
    });

    cy.visit("/");
    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    cy.url().should("include", "/admin/home");

    adminHomePage.openProductRegister();
    registerProductPage.register(product);

    cy.url().should("include", "/admin/listarprodutos");
    verifyProductRowVisible(productsListPage, product.nome);
  });
});
