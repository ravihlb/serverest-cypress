import { API_BASE_URL } from "../support/config";

export default class ProductsApi {
  list(filters = {}, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/produtos`,
      qs: filters,
      ...options,
    });
  }

  getById(id, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/produtos/${id}`,
      ...options,
    });
  }

  create(token, payload, options = {}) {
    const requestOptions = {
      method: "POST",
      url: `${API_BASE_URL}/produtos`,
      body: payload,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }

  update(token, id, payload, options = {}) {
    const requestOptions = {
      method: "PUT",
      url: `${API_BASE_URL}/produtos/${id}`,
      body: payload,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }

  delete(token, id, options = {}) {
    const requestOptions = {
      method: "DELETE",
      url: `${API_BASE_URL}/produtos/${id}`,
      ...options,
    };

    if (token) {
      requestOptions.headers = { Authorization: token, ...options.headers };
    }

    return cy.request(requestOptions);
  }
}
