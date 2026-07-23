# E2E & API Test Guidelines

Derived from the Page Object Model, API client, and data-module patterns used in this project. Targets the [ServeRest](https://serverest.dev) storefront (`front.serverest.dev`) for UI tests and the ServeRest API (`serverest.dev`) for API tests.

## Application documentation

Before implementing API clients, page objects, or tests, read the ServeRest domain map under [`docs/`](docs/):

| Document | Use when |
|---|---|
| [docs/SERVEREST_DDD_MAP.md](docs/SERVEREST_DDD_MAP.md) | Entry point - links to backend and frontend docs |
| [docs/SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) | API clients and API specs - endpoints, auth, request/response shapes, domain rules |
| [docs/SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) | Page objects and E2E specs - UI routes, `data-testid` selectors, UI-to-API mapping, end-to-end flows |

- **API clients** (`cypress/api/`) - follow [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) for routes, payloads, headers, and status codes.
- **Page objects** (`cypress/pages/`) - follow [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) for screens, selectors, and navigation paths.
- **Tests** (`cypress/tests/`) - use both docs; E2E flows and user journeys live in [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md); API-only flows and fixtures align with [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md).

## File layout

```
cypress/
├── api/                  # API client modules (wrap cy.request; no spec files)
├── pages/                # Page Object Model modules (UI only)
├── tests/
│   ├── e2e/              # UI spec files (*.cy.js)
│   └── api/              # API spec files (*.cy.js)
├── fixtures/             # Static JSON fixtures (when file-based data is needed)
├── support/
│   ├── config.js         # Support file + API base URL (supportFile in cypress.config.js)
│   ├── data/             # Shared test data (credentials, payloads)
│   ├── helpers/          # Assertion helpers (no page object or API client classes)
│   └── commands.js       # Custom Cypress commands (e.g. cy.session wrappers)
└── …
cypress.config.js
docs/                     # ServeRest domain map (read before implementing clients, POMs, tests)
├── SERVEREST_DDD_MAP.md  # Index
├── SERVEREST_BACKEND.md  # API reference
└── SERVEREST_FRONTEND.md # Storefront and E2E flows
GUIDELINES.md
```

- UI spec files live in `cypress/tests/e2e/` and use the `*.cy.js` suffix.
- API spec files live in `cypress/tests/api/` and use the `*.cy.js` suffix.
- Page objects live in `cypress/pages/` and export a default class or object with selectors and action methods.
  - Each POM exposes an `elements` map of getters (and parameterized methods) that return Cypress chains via `cy.getByTestId()` or `cy.contains()` when no `data-testid` exists (e.g. `page.elements.emailInput.type(email)`).
- API clients live in `cypress/api/` and export classes or objects that perform `cy.request()` calls and return Cypress chains - no `expect()` inside clients.
- Reusable values (emails, passwords, product payloads) live in `cypress/support/data/`.
- API base URL and shared config live in `cypress/support/config.js`.
- Shared authentication or cross-cutting setup belongs in `cypress/support/commands.js`.

Configure Cypress to pick up specs under `cypress/tests/` (e.g. `specPattern: "cypress/tests/**/*.cy.js"` in `cypress.config.js`).

## Configuration

| Setting | Location | Value |
|---|---|---|
| UI `baseUrl` | `cypress.config.js` → `e2e.baseUrl` | `https://front.serverest.dev` |
| Support file | `cypress.config.js` → `e2e.supportFile` | `cypress/support/config.js` |
| API base URL | `cypress/support/config.js` (or env) | `https://serverest.dev` |

Use relative paths in `cy.visit()` (e.g. `"/"`) - `baseUrl` is set in `cypress.config.js`. API clients read the base URL from `cypress/support/config.js` or `Cypress.env('apiUrl')`.

## Imports

Order imports in four groups:

1. **Cypress globals** - no import needed; `describe`, `it`, `beforeEach`, `cy`, and `expect` are available globally in spec files.

2. **Page objects** - default imports from `../../pages/` (adjust depth per folder):

   ```js
   import LoginPage from "../../pages/LoginPage";
   import ProductsPage from "../../pages/ProductsPage";
   ```

3. **API clients** - default imports from `../../api/` in API specs:

   ```js
   import LoginApi from "../../api/LoginApi";
   import ProductsApi from "../../api/ProductsApi";
   ```

4. **Assertion helpers** - named imports from `../../support/helpers/`:

   ```js
   import { verifyCartSummary } from "../../support/helpers/cart-helper";
   ```

5. **Test data & config** - named imports from `../../support/data/` and `../../support/config.js`:

   ```js
   import { API_BASE_URL } from "../../support/config";
   import { buildUserPayload, DEFAULT_PASSWORD } from "../../support/data/users";
   import { buildProductPayload } from "../../support/data/products";
   ```

Support files (`cypress/support/commands.js`) and API clients may import from `./config.js` and `./data/` using the same conventions.

## Page object elements

Consult [docs/SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) for UI routes, screen inventory, and `data-testid` selectors before adding or changing a page object.

Static entries in a page object's `elements` map must be **getters** that return Cypress chains via `cy.getByTestId()`. Parameterized entries (e.g. table rows, scoped buttons) must be **methods** that return Cypress chains. Never store raw selector strings in `elements`.

**All DOM queries belong in `elements`.** Action methods (e.g. `login`, `deleteUser`, `register`) must never call `cy.get()` or `cy.getByTestId()` directly — only `this.elements.*`. Use `cy.contains()` inside `elements` methods when the frontend has no `data-testid` (e.g. delete buttons labeled "Excluir").

The custom command `cy.getByTestId(testId)` is defined in `cypress/support/commands.js` and queries `[data-testid='…']`. Spec files must not call `cy.get()` or `cy.getByTestId()` either — use page object `elements` instead.

```js
// cypress/pages/LoginPage.js
export default class LoginPage {
  elements = {
    get emailInput() {
      return cy.getByTestId('email');
    },
    get passwordInput() {
      return cy.getByTestId('senha');
    },
    get submitButton() {
      return cy.getByTestId('entrar');
    },
  };

  login(email, password) {
    this.elements.emailInput.clear().type(email);
    this.elements.passwordInput.clear().type(password);
    this.elements.submitButton.click();
  }
}
```

Use `page.elements.fieldName` (no parentheses) for static getters inside page object methods. For parameterized elements, call `page.elements.rowName(value)`. In specs, chain assertions directly on the returned Cypress chain (e.g. `loginPage.elements.emailInput.should('be.visible')`).

For delete flows that scope to a table row:

```js
elements = {
  userRow(email) {
    return cy.contains('tr', email);
  },
  deleteButtonInRow(email) {
    return cy.contains('tr', email).contains('button', 'Excluir');
  },
};

deleteUser(email) {
  cy.on('window:confirm', () => true);
  this.elements.deleteButtonInRow(email).click();
}
```

## Describe / setup / test structure

When a spec file contains **multiple tests** that share preconditions, use `beforeEach`:

```js
describe("E2E - Carrinho", () => {
  beforeEach(() => {
    // shared preconditions
  });

  it("adiciona produto ao carrinho", () => {
    // test body
  });
});
```

When a spec file contains a **single test**, do not add a `beforeEach` block - keep setup in the main test body:

```js
describe("E2E - Autenticação", () => {
  it("login e logout", () => {
    cy.visit("/");

    const loginPage = new LoginPage();
    // ...
  });
});
```

| Convention | Example |
|---|---|
| Describe block name (E2E) | `"E2E - {Test title}"` (e.g. `"E2E - Autenticação"`, `"E2E - Produtos (Cadastrar negativo)"`) |
| `beforeEach` | Only when multiple tests share setup |
| Test name (`it`) | Short, feature-oriented (e.g. `"adiciona produto ao carrinho"`) |

### beforeEach - authentication setup

When a flow requires a logged-in user and the spec has **multiple tests**, centralize login in `beforeEach`. For a single-test spec, perform login at the start of the test body instead.

**UI login:**

```js
beforeEach(() => {
  const loginPage = new LoginPage();

  cy.visit("/");
  loginPage.login(DEFAULT_EMAIL, DEFAULT_PASSWORD);

  cy.url().should("include", "/admin/home");
});
```

**API login** (store token for subsequent requests):

```js
beforeEach(() => {
  const loginApi = new LoginApi();

  loginApi.login(DEFAULT_EMAIL, DEFAULT_PASSWORD).then((response) => {
    cy.wrap(response.body.authorization).as("authToken");
  });
});
```

- Use relative paths in `cy.visit()` - `baseUrl` points at the ServeRest frontend.
- Use credentials and payload builders from `cypress/support/data/`.
- Confirm navigation with `cy.url().should("include", "…")`.
- Prefer `cy.session()` in custom commands when the same user is reused across specs.

## Arrange-Act-Assert

Every test in `cypress/tests/` must follow the **Arrange-Act-Assert** (AAA) pattern:

1. **Arrange** - set up preconditions: test data, page/API client instances, navigation, authentication, and any aliases.
2. **Act** - perform the behavior under test: user actions via page objects or API calls via clients.
3. **Assert** - verify outcomes: UI state, navigation, response status, and response body.

Separate the three phases with blank lines. Do not use `// Arrange`, `// Act`, or `// Assert` comments — phase boundaries should be clear from structure and spacing alone.

**E2E example:**

```js
it("adiciona produto ao carrinho", () => {
  const productsPage = new ProductsPage();
  const cartPage = new CartPage();
  const productName = "Produto Teste";

  cy.visit("/");
  loginPage.login(DEFAULT_EMAIL, DEFAULT_PASSWORD);
  cy.url().should("include", "/admin/home");

  productsPage.openProductList();
  productsPage.addProductToCart(productName);
  cartPage.openCart();

  cy.url().should("include", "/carrinho");
  verifyCartSummary(productName, expectedTotal);
});
```

**API example:**

```js
describe("API - Produtos - Cadastrar", () => {
  const loginApi = new LoginApi();
  const productsApi = new ProductsApi();

  const createProductResponseSuccess = "Cadastro realizado com sucesso";

  it("cadastra produto com todos os campos obrigatórios", () => {
    const productPayload = buildProductPayload({ /* … */ });

    loginApi.login(ADMIN_EMAIL, ADMIN_PASSWORD).then((loginResponse) => {
      const token = loginResponse.body.authorization;

      productsApi.create(token, productPayload).then((createResponse) => {
        expect(createResponse.status).to.eq(201);
        expect(createResponse.body.message).to.eq(createProductResponseSuccess);
      });
    });
  });
});
```

- Do not mix actions and assertions in the same block without a clear phase boundary.
- Shared Arrange steps for multiple tests belong in `beforeEach`; each `it` still ends with Act and Assert in the test body.
- Page objects and API clients handle Act steps; helpers and `expect()` calls belong in Assert.

## Test body patterns

### Instantiate page objects or API clients at the top

Create one instance per page or client used in the flow before any actions. For specs with multiple tests that share the same pages, declare POM instances at the `describe` level (they do not require Cypress commands). Keep `cy.*` calls inside `beforeEach` or `it` blocks only.

```js
// E2E spec — shared POMs at describe level
describe("E2E - Produtos (Cadastrar negativo)", () => {
  const loginPage = new LoginPage();
  const registerProductPage = new RegisterProductPage();

  beforeEach(() => {
    cy.visit("/");
    loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);
  });

  it("rejeita cadastro sem nome", () => {
    registerProductPage.fillForm({ nome: "", /* … */ });
    registerProductPage.submit();
    cy.url().should("include", "/admin/cadastrarprodutos");
  });
});
```

```js
// API spec — clients and response message constants at describe level
const loginApi = new LoginApi();
const productsApi = new ProductsApi();

const createProductResponseSuccess = "Cadastro realizado com sucesso";
```

### Drive the flow through page objects or API clients

UI tests orchestrate user flows by calling page-object methods - not raw `cy.get()` calls in the spec:

```js
productsPage.openProductList();
productsPage.addProductToCart(productName);
cartPage.openCart();
cartPage.proceedToCheckout();
verifyCartSummary(productName, expectedTotal);
```

API tests call client methods - not raw `cy.request()` in the spec:

```js
productsApi.create(token, buildProductPayload({ nome: "Produto Teste" })).then((response) => {
  expect(response.status).to.eq(201);
  expect(response.body.message).to.eq(createProductResponseSuccess);
});
```

### Use centralized test data

- User credentials and registration payloads: constants or builders from `cypress/support/data/users.js`.
- Product payloads: builders from `cypress/support/data/products.js`.
- API URLs and shared headers: `cypress/support/config.js`.

```js
const productPayload = buildProductPayload({
  nome: "Produto Teste",
  preco: 520,
  descricao: "Descrição do produto",
  quantidade: 10,
});
```

### Repeat actions with `for…of`

When the same action applies to multiple items, iterate over an array:

```js
for (const productName of productsToAdd) {
  productsPage.addProductToCart(productName);
}
```

## API client patterns

API clients live under `cypress/api/` and encapsulate `cy.request()` against the ServeRest API. Consult [docs/SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) for every endpoint, auth rule, and example payload before adding or changing a client.

### Structure

```js
// cypress/api/LoginApi.js
import { API_BASE_URL } from "../support/config";

export default class LoginApi {
  login(email, password) {
    return cy.request("POST", `${API_BASE_URL}/login`, { email, password });
  }
}
```

```js
// cypress/tests/api/login.cy.js
import LoginApi from "../../api/LoginApi";
import { buildUserPayload } from "../../support/data/users";

describe("POST /login", () => {
  const loginApi = new LoginApi();

  const loginResponseSuccess = "Login realizado com sucesso";

  it("realiza login com sucesso", () => {
    const { email, password } = buildUserPayload({ administrador: "true" });

    loginApi.login(email, password).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.message).to.eq(loginResponseSuccess);
      expect(response.body.authorization).to.match(/^Bearer /);
    });
  });
});
```

### Conventions

- One client per resource or route group when practical (e.g. `LoginApi.js`, `ProductsApi.js`).
- Clients return Cypress chains from `cy.request()`; specs (or helpers) perform assertions.
- Declare API response message strings as constants immediately after the API client declarations in each spec, separated by a blank line. Reference those constants in `expect(response.body.message)` assertions.
- Create test users/products via client `POST` methods in the test or `beforeEach`, and clean up with `DELETE` when the shared environment requires it.
- Reuse custom commands in `support/commands.js` for session/token caching instead of duplicating login boilerplate across specs.

## Page objects vs assertion helpers

A page object should **never** call `expect()` or chain `.should()` for test assertions. Page objects expose selectors and user actions only - clicks, typing, navigation, and reads that return Cypress chains.

An API client should **never** call `expect()` - it performs requests and returns response chains only.

Assertion logic (functions such as `verifyCartSummary`) belongs in helper files under `cypress/support/helpers/`. Helpers perform the `.should()` / `expect()` calls. Specs import and call helpers directly; do not add verify/assert methods to page object or API client classes.

```js
// cypress/support/helpers/cart-helper.js
export function verifyCartSummary(productName, expectedTotal) {
  cy.contains(".cart-item", productName).should("be.visible");
  cy.get("[data-testid='cart-total']").should("contain", expectedTotal);
}
```

```js
// cypress/tests/e2e/carrinho.cy.js
cartPage.proceedToCheckout();
verifyCartSummary(productName, expectedTotal);
```

## Assertions

### Element visibility via page object elements

When a one-off assertion is enough, chain directly on the element getter in the spec:

```js
checkoutPage.elements.successMessage.should("be.visible");
```

For reusable or multi-step verification, use a helper under `cypress/support/helpers/` instead of adding methods to the page object.

### Navigation

Combine URL checks after navigation actions:

```js
cartPage.openCart();
cy.url().should("include", "/carrinho");
```

- Use `cy.url().should("include", "…")` for post-navigation verification.
- Avoid hard-coding the full origin - rely on `baseUrl` for UI routes.

### API responses

Assert in the spec (or a helper) after calling an API client:

```js
loginApi.login(email, password).then((response) => {
  expect(response.status).to.eq(200);
  expect(response.body.message).to.eq(loginResponseSuccess);
});
```

## Formatting

Project-wide rules come from [`biome.json`](biome.json):

| Setting | Value |
|---|---|
| Indentation | 2 spaces |
| Line endings | LF |
| Final newline | Required |
| Quotes | Double |
| Trailing commas | All (multi-line structures) |
| Semicolons | Always |

Biome applies the JavaScript formatter options above. Run from the project root:

```bash
pnpm exec biome check --write .
pnpm exec biome format --write .
```

Observed in spec files:

- Blank line between Arrange, Act, and Assert phases (see [Arrange-Act-Assert](#arrange-act-assert)).
- Match the indentation and quote style of existing pages and API clients.

## Relationship to test plans

User-flow plans (when present under `plans/user-flows/` or equivalent challenge docs) describe prerequisites, datasets, and step-by-step actions. Spec files should mirror those steps: same payloads, same navigation sequence, same success criteria.

ServeRest domains to cover:

| Domain | UI (`tests/e2e/`) | API (`tests/api/`) |
|---|---|---|
| Autenticação | Login, logout | `POST /login` |
| Usuários | Admin user management | `GET/POST/PUT/DELETE /usuarios` |
| Produtos | Product list and CRUD | `GET/POST/PUT/DELETE /produtos` |
| Carrinhos | Cart and checkout flows | `GET/POST /carrinhos`, `POST …/comprar`, `DELETE …/cancelar-compra` |

## Checklist for new specs

- [ ] Relevant docs reviewed: [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) for API work; [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) for UI and E2E flows.
- [ ] Test body follows Arrange-Act-Assert with clear phase separation (blank lines only; no AAA comments).
- [ ] UI specs in `cypress/tests/e2e/` with `.cy.js` suffix; API specs in `cypress/tests/api/` with `.cy.js` suffix.
- [ ] E2E specs use `describe("E2E - …")` with a descriptive test title.
- [ ] Shared login/navigation in `beforeEach` only when the spec has multiple tests; otherwise keep setup in the test body.
- [ ] Page objects or API clients instantiated at `describe` level when shared across tests, or at the start of the test body for single-test specs.
- [ ] API specs declare response message constants after API client declarations.
- [ ] Page object `elements` static entries are getters returning Cypress chains; parameterized entries are methods. Never store raw selector strings.
- [ ] No `cy.get()` or `cy.getByTestId()` in page object action methods — all DOM queries live in `elements`.
- [ ] No raw `cy.get()` or `cy.getByTestId()` in UI specs — use page objects.
- [ ] No raw `cy.request()` in API specs - delegate to API clients in `cypress/api/`.
- [ ] No `expect()` / `.should()` in page objects or API clients - use helpers in `cypress/support/helpers/` or assert in specs.
- [ ] Test data from `cypress/support/data/` constants/builders; static JSON only in `cypress/fixtures/` when needed.
- [ ] UI navigation confirmed with `cy.url().should()`; API outcomes checked with `expect(response.…)`.
- [ ] Flow steps align with the corresponding plan or challenge requirement.
- [ ] File formatted with Biome (`pnpm exec biome check --write .` from project root).
