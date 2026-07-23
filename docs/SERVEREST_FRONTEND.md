# ServeRest Frontend - Mapa de Domínio (DDD)

Introdução à vitrine ServeRest em [front.serverest.dev](https://front.serverest.dev). Aplicação de página única (SPA) que consome a API ServeRest em [serverest.dev](https://serverest.dev).

Para contratos de API, persistência e regras de backend, consulte [SERVEREST_BACKEND.md](./SERVEREST_BACKEND.md).

**URLs base**

| Camada | Ambiente | URL |
|---|---|---|
| Frontend (UI) | Online | `https://front.serverest.dev` |
| Backend (API) | Online | `https://serverest.dev` |
| Backend (API) | Local | `http://localhost:3000` |

Este projeto Cypress aponta para o frontend online (`cypress.config.js` → `e2e.baseUrl`) e para a API online (`cypress/support/config.js` → `API_BASE_URL`).

---

## Mapa de contexto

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

| Contexto delimitado (UI) | Responsabilidade voltada ao usuário | Dependência de backend |
|---|---|---|
| **Autenticação** | Login, logout, gerenciamento de sessão | `POST /login` |
| **Gestão de Usuários** | Cadastro de usuários, CRUD admin de usuários | `/usuarios` |
| **Catálogo de Produtos** | Navegar e gerenciar produtos da loja | `/produtos` |
| **Pedidos** | Adicionar itens, revisar carrinho, concluir ou cancelar compra | `/carrinhos` |

O frontend não possui regras de negócio. Reserva de estoque, um carrinho por usuário e verificações de admin são aplicadas pela API.

---

## Rotas da aplicação

Rotas observadas em testes de UI e nas diretrizes do projeto (relativas ao `baseUrl`):

| Rota | Propósito | Auth |
|---|---|---|
| `/` | Tela de login | Pública |
| `/admin/home` | Página inicial pós-login / hub de navegação | Autenticado |
| Páginas de listagem de produtos | Navegar no catálogo, adicionar ao carrinho | Autenticado |
| `/carrinho` | Revisão do carrinho e ações de checkout | Autenticado |
| Páginas de gestão de usuários | CRUD admin de usuários | Admin |
| Páginas de gestão de produtos | CRUD admin de produtos | Admin |

Após um login bem-sucedido, a navegação vai para `/admin/home`:

```js
cy.visit("/");
loginPage.login(email, password);
cy.url().should("include", "/admin/home");
```

Navegação do carrinho:

```js
cartPage.openCart();
cy.url().should("include", "/carrinho");
```

---

## Preocupações transversais

### Armazenamento de sessão e token

A UI autentica via `POST /login` e armazena o valor `authorization` retornado (token Bearer). Esse token é enviado em chamadas protegidas à API (criação de carrinho, checkout, mutações admin de produtos).

Tempo de vida do token: **600 segundos** (10 minutos). Tokens expirados geram respostas `401` da API; a UI deve redirecionar para o login.

### UI baseada em papéis

Usuários com `administrador: "true"` podem acessar telas de gestão de produtos e usuários. Usuários não admin podem navegar nos produtos e gerenciar o próprio carrinho.

Admin seed para exploração manual: `fulano@qa.com` / `teste`.

### Seletores de teste (`data-testid`)

A vitrine expõe seletores estáveis para automação. Use `cy.getByTestId(testId)` (definido em `cypress/support/commands.js`) ou page objects que o encapsulam.

| Seletor | Elemento | Tela |
|---|---|---|
| `[data-testid='email']` | Campo de e-mail | Login, cadastro de usuário |
| `[data-testid='senha']` | Campo de senha | Login |
| `[data-testid='entrar']` | Botão de envio do login | Login |
| `[data-testid='nome']` | Campo de nome | Cadastro de usuário/produto |
| `[data-testid='password']` | Campo de senha | Cadastro de usuário |
| `[data-testid='checkbox']` | Checkbox de admin | Cadastro de usuário |
| `[data-testid='cadastrarUsuario']` | Envio do cadastro de usuário | Cadastro admin de usuário |
| `[data-testid='preco']` | Campo de preço | Cadastro de produto |
| `[data-testid='descricao']` | Campo de descrição | Cadastro de produto |
| `[data-testid='quantity']` | Campo de quantidade | Cadastro de produto |
| `[data-testid='cadastarProdutos']` | Envio do cadastro de produto | Cadastro admin de produto (observe o typo no frontend) |
| `[data-testid='listarUsuarios']` | Link de listar usuários | Home admin |
| `[data-testid='cadastrarUsuarios']` | Link de cadastrar usuários | Home admin |
| `[data-testid='listarProdutos']` | Link de listar produtos | Home admin |
| `[data-testid='cadastrarProdutos']` | Link de cadastrar produtos | Home admin |
| `[data-testid='logout']` | Botão de logout | Navbar admin/cliente |
| `[data-testid='shopping-cart-product-quantity']` | Quantidade do item no carrinho | Carrinho |
| `button` contendo `Excluir` | Ação de excluir linha | Lista de usuários/produtos (sem `data-testid`; escopo via linha da tabela) |

### Referência de seletores dos page objects

Seletores usados pelos page objects em `cypress/pages/`:

| Page object | Elemento | Query |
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
| `RegisterProductPage` | `submitButton` | `[data-testid='cadastarProdutos']` (typo no frontend) |
| `AdminHomePage` | `usersListLink` | `[data-testid='listarUsuarios']` |
| `AdminHomePage` | `userRegisterLink` | `[data-testid='cadastrarUsuarios']` |
| `AdminHomePage` | `productsListLink` | `[data-testid='listarProdutos']` |
| `AdminHomePage` | `productRegisterLink` | `[data-testid='cadastrarProdutos']` |
| `AdminHomePage` | `logoutButton` | `[data-testid='logout']` |
| `UsersListPage` | `userRow(email)` | `cy.contains('tr', email)` |
| `UsersListPage` | `deleteButtonInRow(email)` | `cy.contains('tr', email).contains('button', 'Excluir')` |
| `ProductsListPage` | `productRow(name)` | `cy.contains('tr', name)` |
| `ProductsListPage` | `deleteButtonInRow(name)` | `cy.contains('tr', name).contains('button', 'Excluir')` |

Exemplo de padrão de page object deste projeto:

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

## Contexto de Autenticação

### Agregado de UI: Sessão autenticada

| Conceito | Detalhes |
|---|---|
| **Gatilho** | Usuário envia o formulário de login |
| **Chamada à API** | `POST /login` com `{ email, password }` |
| **Sucesso** | Redirecionamento para `/admin/home`; token armazenado no cliente |
| **Falha** | Mensagem de erro exibida na página de login |

**Requisição à API (por trás do formulário de login)**

```http
POST /login HTTP/1.1
Host: serverest.dev
Content-Type: application/json

{
    "email": "fulano@qa.com",
    "password": "teste"
}
```

**Resposta da API `200`**

```json
{
    "message": "Login realizado com sucesso",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Fluxo de UI: Login e logout

1. Visite `/`.
2. Informe e-mail e senha; envie.
3. O app chama `POST /login`.
4. Em caso de sucesso, redireciona para `/admin/home`.
5. O logout limpa a sessão e retorna para `/`.

---

## Contexto de Gestão de Usuários

### Capacidades da UI

| Ação | Caminho típico na UI | Chamada à API |
|---|---|---|
| Cadastrar novo usuário | Formulário de cadastro | `POST /usuarios` |
| Listar usuários | Lista admin de usuários | `GET /usuarios` |
| Editar usuário | Formulário admin de edição | `PUT /usuarios/:id` |
| Excluir usuário | Ação admin de exclusão | `DELETE /usuarios/:id` |

**Requisição de cadastro (API)**

```json
{
    "nome": "Fulano da Silva",
    "email": "beltrano@qa.com.br",
    "password": "teste",
    "administrador": "true"
}
```

**Resposta de cadastro `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "jogfODIlXsqxNFS2"
}
```

### Fluxo de UI: Cadastrar e gerenciar usuários

1. Abra o cadastro (a partir da área de login ou da seção admin).
2. Preencha `nome`, `email`, `password`, `administrador`.
3. Envie - o app chama `POST /usuarios`.
4. Usuários admin podem listar, editar ou excluir pelas telas de gestão de usuários.
5. Excluir um usuário com carrinho ativo falha na camada da API.

---

## Contexto de Catálogo de Produtos

### Capacidades da UI

| Ação | Quem | Chamada à API |
|---|---|---|
| Navegar nos produtos | Qualquer usuário autenticado | `GET /produtos` |
| Ver detalhe do produto | Qualquer usuário autenticado | `GET /produtos/:id` |
| Criar produto | Admin | `POST /produtos` |
| Atualizar produto | Admin | `PUT /produtos/:id` |
| Excluir produto | Admin | `DELETE /produtos/:id` |
| Adicionar ao carrinho | Qualquer usuário autenticado | Leva a `POST /carrinhos` (contexto de Pedidos) |

**Resposta de listagem de produtos (API)**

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

### Fluxo de UI: Admin gerencia o catálogo

1. Faça login como admin (`administrador: "true"`).
2. Navegue até a gestão de produtos a partir de `/admin/home`.
3. Crie, edite ou exclua produtos - cada ação corresponde ao endpoint `/produtos` com o token Bearer.
4. Todos os usuários podem navegar na listagem pública de produtos renderizada a partir de `GET /produtos`.

---

## Contexto de Pedidos (Carrinho)

### Agregado de UI: Carrinho de compras

| Conceito | Detalhes |
|---|---|
| **Restrição** | Um carrinho por usuário (aplicado pela API) |
| **Estoque** | Reservado quando o carrinho é criado via API |
| **Checkout concluído** | Carrinho excluído; estoque permanece reduzido |
| **Checkout cancelado** | Carrinho excluído; estoque restaurado |

### Capacidades da UI

| Ação | UI | Chamada à API |
|---|---|---|
| Adicionar produto ao carrinho | Ação "adicionar" na listagem de produtos | `POST /carrinhos` |
| Ver carrinho | Navegar para `/carrinho` | `GET /carrinhos/:id` (ou filtro de listagem) |
| Concluir compra | Confirmar checkout | `DELETE /carrinhos/concluir-compra` |
| Cancelar compra | Cancelar checkout | `DELETE /carrinhos/cancelar-compra` |

**Requisição de criação de carrinho (API)**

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

**Resposta de criação de carrinho `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "qbMqntef4iTOwWfg"
}
```

**Resposta de detalhe do carrinho (API)**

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

### Fluxo de UI: Carrinho e checkout

1. Na listagem de produtos, adicione um ou mais produtos ao carrinho.
2. Abra `/carrinho` para revisar itens e quantidades (`[data-testid='shopping-cart-product-quantity']`).
3. **Concluir compra** - o app chama `DELETE /carrinhos/concluir-compra`.
4. **Cancelar compra** - o app chama `DELETE /carrinhos/cancelar-compra` e o estoque é restaurado.

---

## Fluxos de usuário ponta a ponta

Estes fluxos abrangem a UI da vitrine e a API ServeRest.

### Compra ponta a ponta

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

**Passos**

1. Visite `https://front.serverest.dev/` e cadastre-se ou faça login.
2. (Admin) Garanta que existam produtos via gestão de produtos ou use o catálogo seed.
3. Navegue nos produtos e adicione itens ao carrinho.
4. Abra `/carrinho` para revisar itens e total.
5. Conclua ou cancele a compra - cada ação dispara o endpoint de carrinho correspondente na API.

### Onboarding admin ponta a ponta

1. Cadastre um usuário com `administrador: "true"` (cadastro na UI ou `POST /usuarios`).
2. Faça login - vá para `/admin/home`.
3. Crie produtos pelas telas admin de produtos.
4. Opcionalmente, cadastre usuários adicionais via gestão de usuários.

### Comprador ponta a ponta (não admin)

1. Cadastre-se ou faça login com um usuário padrão.
2. Navegue no catálogo de produtos.
3. Adicione produtos ao carrinho e vá para `/carrinho`.
4. Conclua ou cancele a compra.

---

## Referência de mapeamento UI para API

| Domínio da UI | Ação do usuário | Método | Caminho da API |
|---|---|---|---|
| Autenticação | Login | `POST` | `/login` |
| Gestão de Usuários | Cadastrar | `POST` | `/usuarios` |
| Gestão de Usuários | Listar / visualizar | `GET` | `/usuarios`, `/usuarios/:id` |
| Gestão de Usuários | Atualizar | `PUT` | `/usuarios/:id` |
| Gestão de Usuários | Excluir | `DELETE` | `/usuarios/:id` |
| Catálogo de Produtos | Navegar | `GET` | `/produtos`, `/produtos/:id` |
| Catálogo de Produtos | Criar (admin) | `POST` | `/produtos` |
| Catálogo de Produtos | Atualizar (admin) | `PUT` | `/produtos/:id` |
| Catálogo de Produtos | Excluir (admin) | `DELETE` | `/produtos/:id` |
| Pedidos | Adicionar ao carrinho | `POST` | `/carrinhos` |
| Pedidos | Ver carrinho | `GET` | `/carrinhos/:id` |
| Pedidos | Concluir compra | `DELETE` | `/carrinhos/concluir-compra` |
| Pedidos | Cancelar compra | `DELETE` | `/carrinhos/cancelar-compra` |

---

## Início rápido (UI)

1. Abra [https://front.serverest.dev](https://front.serverest.dev).
2. Faça login com o admin seed: `fulano@qa.com` / `teste`.
3. Confirme o redirecionamento para `/admin/home`.
4. Navegue nos produtos, adicione ao carrinho, abra `/carrinho`.
5. Conclua ou cancele o checkout.

Para testes de UI com Cypress neste repositório:

```bash
pnpm test:open    # interativo
pnpm test:e2e     # headless
```

Configure `baseUrl` em `cypress.config.js` e a URL da API em `cypress/support/config.js`. Consulte [GUIDELINES.md](../GUIDELINES.md) para convenções de Page Object e specs.
