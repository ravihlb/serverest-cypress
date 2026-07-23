import LoginApi from "../../api/LoginApi";

export const AUTH_STORAGE_KEYS = {
  token: "serverest/userToken",
  email: "serverest/userEmail",
  nome: "serverest/userNome",
};

function setAuthLocalStorage(win, { token, email, nome }) {
  win.localStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  win.localStorage.setItem(AUTH_STORAGE_KEYS.email, email);
  if (nome) {
    win.localStorage.setItem(AUTH_STORAGE_KEYS.nome, nome);
  }
}

/**
 * Autentica via API e injeta o token no localStorage antes de carregar a UI.
 * @see https://docs.cypress.io/guides/end-to-end-testing/testing-your-app#Custom-Login-Commands
 */
export function authenticateViaApi(user, token, { path = "/admin/home" } = {}) {
  const visitAuthenticated = (authToken) => {
    cy.visit(path, {
      onBeforeLoad(win) {
        setAuthLocalStorage(win, {
          token: authToken,
          email: user.email,
          nome: user.nome,
        });
      },
    });
  };

  if (token) {
    visitAuthenticated(token);
    return cy.wrap({ user, token });
  }

  const loginApi = new LoginApi();
  return loginApi.login(user.email, user.password).then((loginResponse) => {
    const authToken = loginResponse.body.authorization;
    visitAuthenticated(authToken);
    return cy.wrap({ user, token: authToken });
  });
}
