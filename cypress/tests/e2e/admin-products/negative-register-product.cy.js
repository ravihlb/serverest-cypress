import AdminHomePage from "../../../pages/AdminHomePage";
import LoginPage from "../../../pages/LoginPage";
import RegisterProductPage from "../../../pages/RegisterProductPage";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";

describe("E2E - Produtos (Cadastrar negativo)", () => {
  const loginPage = new LoginPage();
  const adminHomePage = new AdminHomePage();
  const registerProductPage = new RegisterProductPage();

  beforeEach(() => {
    cy.visit("/");
    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    cy.url().should("include", "/admin/home");
    adminHomePage.openProductRegister();
    cy.url().should("include", "/admin/cadastrarprodutos");
  });

  it("rejeita cadastro sem nome", () => {
    registerProductPage.fillForm({
      nome: "",
      preco: 520,
      descricao: "Descrição do produto teste",
      quantidade: 10,
    });
    registerProductPage.submit();

    cy.url().should("include", "/admin/cadastrarprodutos");
  });

  it("rejeita cadastro sem preço", () => {
    registerProductPage.fillForm({
      nome: "Produto Teste Negativo",
      preco: "",
      descricao: "Descrição do produto teste",
      quantidade: 10,
    });
    registerProductPage.submit();

    cy.url().should("include", "/admin/cadastrarprodutos");
  });

  it("rejeita cadastro sem descrição", () => {
    registerProductPage.fillForm({
      nome: "Produto Teste Negativo",
      preco: 520,
      descricao: "",
      quantidade: 10,
    });
    registerProductPage.submit();

    cy.url().should("include", "/admin/cadastrarprodutos");
  });

  it("rejeita cadastro sem quantidade", () => {
    registerProductPage.fillForm({
      nome: "Produto Teste Negativo",
      preco: 520,
      descricao: "Descrição do produto teste",
      quantidade: "",
    });
    registerProductPage.submit();

    cy.url().should("include", "/admin/cadastrarprodutos");
  });
});
