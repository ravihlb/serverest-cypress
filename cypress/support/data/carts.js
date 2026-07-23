export const SEED_PRODUCT_ID = "BeeJh5lz3k6kSIzA";
export const SEED_PRODUCT_UNIT_PRICE = 470;

export function buildCartPayload(produtos, overrides = {}) {
  return {
    produtos,
    ...overrides,
  };
}

export function buildCartProduct(idProduto, quantidade) {
  return {
    idProduto,
    quantidade,
  };
}
