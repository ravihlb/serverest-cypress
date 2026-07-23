export const DEFAULT_PASSWORD = "teste";

export const ADMIN_PASSWORD = DEFAULT_PASSWORD;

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

export function buildAdminPayload(overrides = {}) {
  return buildUserPayload({
    nome: "Admin Teste",
    email: uniqueEmail("admin"),
    password: DEFAULT_PASSWORD,
    administrador: "true",
    ...overrides,
  });
}
