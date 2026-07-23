export const DEFAULT_PASSWORD = "teste";

export const ADMIN_EMAIL = "fulano@qa.com";
export const ADMIN_PASSWORD = "teste";
export const ADMIN_NAME = "Fulano da Silva";

export function uniqueEmail(localPart = "usuario") {
  return `${localPart}.${Date.now()}@qa.com`;
}

export function buildUserPayload(overrides = {}) {
  return {
    nome: "Usuário Teste",
    email: uniqueEmail("usuario"),
    password: DEFAULT_PASSWORD,
    administrador: "false",
    ...overrides,
  };
}
