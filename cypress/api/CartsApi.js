import { API_BASE_URL } from "../support/config";

export default class CartsApi {
  list(filters = {}, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/carrinhos`,
      qs: filters,
      ...options,
    });
  }

  getById(id, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/carrinhos/${id}`,
      ...options,
    });
  }

  create(token, payload, options = {}) {
    const requestOptions = {
      method: "POST",
      url: `${API_BASE_URL}/carrinhos`,
      body: payload,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }

  completePurchase(token, options = {}) {
    const requestOptions = {
      method: "DELETE",
      url: `${API_BASE_URL}/carrinhos/concluir-compra`,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }

  cancelPurchase(token, options = {}) {
    const requestOptions = {
      method: "DELETE",
      url: `${API_BASE_URL}/carrinhos/cancelar-compra`,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }
}
