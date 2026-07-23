export function uniqueProductName(prefix = "Produto Teste") {
  return `${prefix} ${Date.now()}`;
}

export function buildProductPayload(overrides = {}) {
  return {
    nome: uniqueProductName(),
    preco: 520,
    descricao: "Descrição do produto teste",
    quantidade: 10,
    ...overrides,
  };
}
