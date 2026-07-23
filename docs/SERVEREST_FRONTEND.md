# ServeRest Frontend - Domain Map (DDD)

Introduction to the ServeRest storefront at [front.serverest.dev](https://front.serverest.dev). Single-page application (SPA) that consumes the ServeRest API at [serverest.dev](https://serverest.dev).

For API contracts, persistence, and backend rules, see [SERVEREST_BACKEND.md](./SERVEREST_BACKEND.md).

**Base URLs**

| Layer | Environment | URL |
|---|---|---|
| Frontend (UI) | Online | `https://front.serverest.dev` |
| Backend (API) | Online | `https://serverest.dev` |
| Backend (API) | Local | `http://localhost:3000` |

This Cypress project targets the online frontend (`cypress.config.js` → `e2e.baseUrl`) and the online API (`cypress/support/config.js` → `API_BASE_URL`).

---

## Context map

```mermaid
flowchart LR
  subgraph UI["Presentation Layer"]
    LoginPage["Login / Register"]
    AdminHome["Admin Home"]
    ProductsUI["Product Catalog UI"]
    UsersUI["User Management UI"]
    CartUI["Cart / Checkout UI"]
  end

  subgraph API["ServeRest API"]
    Login["POST /login"]
    Usuarios["/usuarios"]
    Produtos["/produtos"]
    Carrinhos["/carrinhos"]
  end

  LoginPage --> Login
  LoginPage --> Usuarios
  AdminHome --> Produtos
  AdminHome --> UsersUI
  ProductsUI --> Produtos
  UsersUI --> Usuarios
  CartUI --> Carrinhos
  CartUI --> Produtos
```

| Bounded context (UI) | User-facing responsibility | Backend dependency |
|---|---|---|
| **Authentication** | Login, logout, session handling | `POST /login` |
| **User Management** | Register users, admin user CRUD | `/usuarios` |
| **Product Catalog** | Browse and manage store products | `/produtos` |
| **Ordering** | Add items, review cart, complete or cancel purchase | `/carrinhos` |

The frontend does not own business rules. Stock reservation, one-cart-per-user, and admin checks are enforced by the API.

---

## Application routes

Routes observed in UI tests and project guidelines (relative to `baseUrl`):

| Route | Purpose | Auth |
|---|---|---|
| `/` | Login screen | Public |
| `/admin/home` | Post-login landing / navigation hub | Authenticated |
| Product list pages | Browse catalog, add to cart | Authenticated |
| `/carrinho` | Cart review and checkout actions | Authenticated |
| User management pages | Admin CRUD for users | Admin |
| Product management pages | Admin CRUD for products | Admin |

After a successful login, navigation lands on `/admin/home`:

```js
cy.visit("/");
loginPage.login(email, password);
cy.url().should("include", "/admin/home");
```

Cart navigation:

```js
cartPage.openCart();
cy.url().should("include", "/carrinho");
```

---

## Cross-cutting concerns

### Session and token storage

The UI authenticates via `POST /login` and stores the returned `authorization` value (Bearer token). That token is sent on protected API calls (cart creation, checkout, admin product mutations).

Token lifetime: **600 seconds** (10 minutes). Expired tokens yield API `401` responses; the UI should redirect to login.

### Role-based UI

Users with `administrador: "true"` can access product and user management screens. Non-admin users can browse products and manage their own cart.

Seed admin for manual exploration: `fulano@qa.com` / `teste`.

### Test selectors (`data-testid`)

The storefront exposes stable selectors for automation. Use `cy.getByTestId(testId)` (defined in `cypress/support/commands.js`) or page objects that wrap it.

| Selector | Element | Screen |
|---|---|---|
| `[data-testid='email']` | Email input | Login, user registration |
| `[data-testid='senha']` | Password input | Login |
| `[data-testid='entrar']` | Login submit button | Login |
| `[data-testid='nome']` | Name input | User/product registration |
| `[data-testid='password']` | Password input | User registration |
| `[data-testid='checkbox']` | Admin checkbox | User registration |
| `[data-testid='cadastrarUsuario']` | Register user submit | Admin user registration |
| `[data-testid='preco']` | Price input | Product registration |
| `[data-testid='descricao']` | Description input | Product registration |
| `[data-testid='quantity']` | Quantity input | Product registration |
| `[data-testid='cadastarProdutos']` | Register product submit | Admin product registration (note frontend typo) |
| `[data-testid='listarUsuarios']` | List users link | Admin home |
| `[data-testid='cadastrarUsuarios']` | Register users link | Admin home |
| `[data-testid='listarProdutos']` | List products link | Admin home |
| `[data-testid='cadastrarProdutos']` | Register products link | Admin home |
| `[data-testid='logout']` | Logout button | Admin/client navbar |
| `[data-testid='shopping-cart-product-quantity']` | Cart line-item quantity | Cart |
| `button` containing `Excluir` | Delete row action | User/product list (no `data-testid`; scope via table row) |

### Page object selector reference

Selectors used by page objects under `cypress/pages/`:

| Page object | Element | Query |
|---|---|---|
| `LoginPage` | `emailInput` | `[data-testid='email']` |
| `LoginPage` | `passwordInput` | `[data-testid='senha']` |
| `LoginPage` | `submitButton` | `[data-testid='entrar']` |
| `RegisterUserPage` | `nameInput` | `[data-testid='nome']` |
| `RegisterUserPage` | `emailInput` | `[data-testid='email']` |
| `RegisterUserPage` | `passwordInput` | `[data-testid='password']` |
| `RegisterUserPage` | `adminCheckbox` | `[data-testid='checkbox']` |
| `RegisterUserPage` | `submitButton` | `[data-testid='cadastrarUsuario']` |
| `RegisterProductPage` | `nameInput` | `[data-testid='nome']` |
| `RegisterProductPage` | `priceInput` | `[data-testid='preco']` |
| `RegisterProductPage` | `descriptionInput` | `[data-testid='descricao']` |
| `RegisterProductPage` | `quantityInput` | `[data-testid='quantity']` |
| `RegisterProductPage` | `submitButton` | `[data-testid='cadastarProdutos']` (frontend typo) |
| `AdminHomePage` | `usersListLink` | `[data-testid='listarUsuarios']` |
| `AdminHomePage` | `userRegisterLink` | `[data-testid='cadastrarUsuarios']` |
| `AdminHomePage` | `productsListLink` | `[data-testid='listarProdutos']` |
| `AdminHomePage` | `productRegisterLink` | `[data-testid='cadastrarProdutos']` |
| `AdminHomePage` | `logoutButton` | `[data-testid='logout']` |
| `UsersListPage` | `userRow(email)` | `cy.contains('tr', email)` |
| `UsersListPage` | `deleteButtonInRow(email)` | `cy.contains('tr', email).contains('button', 'Excluir')` |
| `ProductsListPage` | `productRow(name)` | `cy.contains('tr', name)` |
| `ProductsListPage` | `deleteButtonInRow(name)` | `cy.contains('tr', name).contains('button', 'Excluir')` |

Example page object pattern from this project:

```js
export default class LoginPage {
  elements = {
    get emailInput() {
      return cy.getByTestId("email");
    },
    get passwordInput() {
      return cy.getByTestId("senha");
    },
    get submitButton() {
      return cy.getByTestId("entrar");
    },
  };

  login(email, password) {
    this.elements.emailInput.clear().type(email);
    this.elements.passwordInput.clear().type(password);
    this.elements.submitButton.click();
  }
}
```

---

## Authentication context

### UI aggregate: Authenticated session

| Concept | Details |
|---|---|
| **Trigger** | User submits login form |
| **API call** | `POST /login` with `{ email, password }` |
| **Success** | Redirect to `/admin/home`; token stored client-side |
| **Failure** | Error message shown on login page |

**API request (behind the login form)**

```http
POST /login HTTP/1.1
Host: serverest.dev
Content-Type: application/json

{
    "email": "fulano@qa.com",
    "password": "teste"
}
```

**API response `200`**

```json
{
    "message": "Login realizado com sucesso",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### UI flow: Login and logout

1. Visit `/`.
2. Enter email and password; submit.
3. App calls `POST /login`.
4. On success, redirect to `/admin/home`.
5. Logout clears the session and returns to `/`.

---

## User Management context

### UI capabilities

| Action | Typical UI path | API call |
|---|---|---|
| Register new user | Registration form | `POST /usuarios` |
| List users | Admin user list | `GET /usuarios` |
| Edit user | Admin edit form | `PUT /usuarios/:id` |
| Delete user | Admin delete action | `DELETE /usuarios/:id` |

**Register request (API)**

```json
{
    "nome": "Fulano da Silva",
    "email": "beltrano@qa.com.br",
    "password": "teste",
    "administrador": "true"
}
```

**Register response `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "jogfODIlXsqxNFS2"
}
```

### UI flow: Register and manage users

1. Open registration (from login area or admin section).
2. Fill `nome`, `email`, `password`, `administrador`.
3. Submit - app calls `POST /usuarios`.
4. Admin users can list, edit, or delete via user management screens.
5. Deleting a user with an active cart fails at the API layer.

---

## Product Catalog context

### UI capabilities

| Action | Who | API call |
|---|---|---|
| Browse products | Any authenticated user | `GET /produtos` |
| View product detail | Any authenticated user | `GET /produtos/:id` |
| Create product | Admin | `POST /produtos` |
| Update product | Admin | `PUT /produtos/:id` |
| Delete product | Admin | `DELETE /produtos/:id` |
| Add to cart | Any authenticated user | Leads to `POST /carrinhos` (Ordering context) |

**Product list response (API)**

```json
{
    "quantidade": 1,
    "produtos": [
        {
            "nome": "Logitech MX Vertical",
            "preco": 470,
            "descricao": "Mouse",
            "quantidade": 381,
            "_id": "BeeJh5lz3k6kSIzA"
        }
    ]
}
```

### UI flow: Admin manages catalog

1. Log in as admin (`administrador: "true"`).
2. Navigate to product management from `/admin/home`.
3. Create, edit, or delete products - each action maps to the corresponding `/produtos` endpoint with the Bearer token.
4. All users can browse the public product list rendered from `GET /produtos`.

---

## Ordering context (Cart)

### UI aggregate: Shopping cart

| Concept | Details |
|---|---|
| **Constraint** | One cart per user (API enforced) |
| **Stock** | Reserved when cart is created via API |
| **Checkout complete** | Cart deleted; stock stays reduced |
| **Checkout cancel** | Cart deleted; stock restored |

### UI capabilities

| Action | UI | API call |
|---|---|---|
| Add product to cart | Product list "add" action | `POST /carrinhos` |
| View cart | Navigate to `/carrinho` | `GET /carrinhos/:id` (or list filter) |
| Complete purchase | Checkout confirm | `DELETE /carrinhos/concluir-compra` |
| Cancel purchase | Checkout cancel | `DELETE /carrinhos/cancelar-compra` |

**Create cart request (API)**

```http
POST /carrinhos HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
    "produtos": [
        { "idProduto": "BeeJh5lz3k6kSIzA", "quantidade": 2 }
    ]
}
```

**Create cart response `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "qbMqntef4iTOwWfg"
}
```

**Cart detail response (API)**

```json
{
    "produtos": [
        {
            "idProduto": "BeeJh5lz3k6kSIzA",
            "quantidade": 2,
            "precoUnitario": 470
        }
    ],
    "precoTotal": 940,
    "quantidadeTotal": 2,
    "idUsuario": "0uxuPY0cbmQhpEz1",
    "_id": "qbMqntef4iTOwWfg"
}
```

### UI flow: Cart and checkout

1. From the product list, add one or more products to the cart.
2. Open `/carrinho` to review items and quantities (`[data-testid='shopping-cart-product-quantity']`).
3. **Complete purchase** - app calls `DELETE /carrinhos/concluir-compra`.
4. **Cancel purchase** - app calls `DELETE /carrinhos/cancelar-compra` and stock is restored.

---

## End-to-end user flows

These flows span the storefront UI and the ServeRest API.

### End-to-end purchase

```mermaid
sequenceDiagram
  participant U as User
  participant FE as front.serverest.dev
  participant API as serverest.dev
  participant Stock as Product Stock

  U->>FE: Visit / and register or login
  FE->>API: POST /usuarios (optional)
  FE->>API: POST /login
  API-->>FE: Bearer token
  FE-->>U: Redirect to /admin/home

  Note over U,FE: Admin creates products (if needed)
  U->>FE: Open product management
  FE->>API: POST /produtos (admin token)

  U->>FE: Add products to cart
  FE->>API: POST /carrinhos (token + produtos)
  API->>Stock: Decrement quantidade
  API-->>FE: 201 cart _id

  U->>FE: Open /carrinho

  alt Complete purchase
    U->>FE: Confirm checkout
    FE->>API: DELETE /carrinhos/concluir-compra
    API-->>FE: Cart deleted, stock stays reduced
  else Cancel purchase
    U->>FE: Cancel checkout
    FE->>API: DELETE /carrinhos/cancelar-compra
    API->>Stock: Restore quantidade
    API-->>FE: Cart deleted, stock restored
  end
```

**Steps**

1. Visit `https://front.serverest.dev/` and register or log in.
2. (Admin) Ensure products exist via product management or use seed catalog.
3. Browse products and add items to the cart.
4. Open `/carrinho` to review line items and total.
5. Complete purchase or cancel - each action triggers the matching cart endpoint on the API.

### End-to-end admin onboarding

1. Register a user with `administrador: "true"` (UI registration or `POST /usuarios`).
2. Log in - land on `/admin/home`.
3. Create products via the admin product screens.
4. Optionally register additional users via user management.

### End-to-end shopper (non-admin)

1. Register or log in with a standard user.
2. Browse the product catalog.
3. Add products to cart and proceed to `/carrinho`.
4. Complete or cancel the purchase.

---

## UI-to-API mapping reference

| UI domain | User action | Method | API path |
|---|---|---|---|
| Authentication | Login | `POST` | `/login` |
| User Management | Register | `POST` | `/usuarios` |
| User Management | List / view | `GET` | `/usuarios`, `/usuarios/:id` |
| User Management | Update | `PUT` | `/usuarios/:id` |
| User Management | Delete | `DELETE` | `/usuarios/:id` |
| Product Catalog | Browse | `GET` | `/produtos`, `/produtos/:id` |
| Product Catalog | Create (admin) | `POST` | `/produtos` |
| Product Catalog | Update (admin) | `PUT` | `/produtos/:id` |
| Product Catalog | Delete (admin) | `DELETE` | `/produtos/:id` |
| Ordering | Add to cart | `POST` | `/carrinhos` |
| Ordering | View cart | `GET` | `/carrinhos/:id` |
| Ordering | Complete purchase | `DELETE` | `/carrinhos/concluir-compra` |
| Ordering | Cancel purchase | `DELETE` | `/carrinhos/cancelar-compra` |

---

## Quick start (UI)

1. Open [https://front.serverest.dev](https://front.serverest.dev).
2. Log in with seed admin: `fulano@qa.com` / `teste`.
3. Confirm redirect to `/admin/home`.
4. Browse products, add to cart, open `/carrinho`.
5. Complete or cancel checkout.

For Cypress UI tests in this repo:

```bash
pnpm exec cypress open   # or cypress run
```

Configure `baseUrl` in `cypress.config.js` and API URL in `cypress/support/config.js`. See [GUIDELINES.md](../GUIDELINES.md) for Page Object and spec conventions.
