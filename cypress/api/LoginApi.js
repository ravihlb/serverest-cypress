import { API_BASE_URL } from "../support/config";

export default class LoginApi {
  login(email, password, options = {}) {
    return cy.request({
      method: "POST",
      url: `${API_BASE_URL}/login`,
      body: { email, password },
      ...options,
    });
  }

  loginWithBody(body, options = {}) {
    return cy.request({
      method: "POST",
      url: `${API_BASE_URL}/login`,
      body,
      ...options,
    });
  }
}
