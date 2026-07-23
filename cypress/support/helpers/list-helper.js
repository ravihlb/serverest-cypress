export function verifyUserRowVisible(usersListPage, email, { nome } = {}) {
  const row = usersListPage.elements.userRow(email);

  row.should("be.visible");
  if (nome) {
    row.should("contain", nome);
  }
}

export function verifyUserRowNotExist(usersListPage, email) {
  usersListPage.elements.userRow(email).should("not.exist");
}

export function verifySelfDeleteBlocked(
  usersListPage,
  email,
  { userId, usersApi } = {},
) {
  usersListPage.elements.userRow(email).should("be.visible");
  cy.url().should("include", "/admin/listarusuarios");

  if (userId && usersApi) {
    usersApi.getById(userId).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.email).to.eq(email);
    });
  }
}

export function verifyProductRowVisible(productsListPage, name) {
  productsListPage.elements.productRow(name).should("be.visible");
}

export function verifyProductRowNotExist(productsListPage, name) {
  productsListPage.elements.productRow(name).should("not.exist");
}

export function verifyProductRowDetails(
  productsListPage,
  { nome, preco, descricao, quantidade },
) {
  const row = productsListPage.elements.productRow(nome);

  row.should("be.visible");
  row.should("contain", String(preco));
  row.should("contain", descricao);
  row.should("contain", String(quantidade));
}
