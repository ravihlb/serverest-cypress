import { API_BASE_URL } from "../support/config";

export default class UsersApi {
  list(filters = {}, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/usuarios`,
      qs: filters,
      ...options,
    });
  }

  getById(id, options = {}) {
    return cy.request({
      method: "GET",
      url: `${API_BASE_URL}/usuarios/${id}`,
      ...options,
    });
  }

  create(payload, options = {}) {
    return cy.request({
      method: "POST",
      url: `${API_BASE_URL}/usuarios`,
      body: payload,
      ...options,
    });
  }

  update(id, payload, options = {}) {
    return cy.request({
      method: "PUT",
      url: `${API_BASE_URL}/usuarios/${id}`,
      body: payload,
      ...options,
    });
  }

  delete(id, options = {}) {
    return cy.request({
      method: "DELETE",
      url: `${API_BASE_URL}/usuarios/${id}`,
      ...options,
    });
  }
}
