# Testes Cypress E2E e API - ServeRest

Suite de testes automatizados para o [ServeRest](https://serverest.dev): testes de API contra `https://serverest.dev` e testes E2E contra a loja em `https://front.serverest.dev`.

O projeto separa responsabilidades em camada de clientes API, Page Object Models (POMs), dados compartilhados, helpers de asserção e arquivos de spec. Convenções e padrões estão em [`docs/GUIDELINES.md`](docs/GUIDELINES.md). A referência de domínio do ServeRest fica em [`docs/`](docs/).

## Estrutura do projeto

```
.
├── cypress                     - raiz da suite Cypress (configuração, suporte e specs)
│   ├── api                     - clientes HTTP para os endpoints do ServeRest
│   ├── pages                   - Page Object Models com seletores e ações de UI
│   ├── support                 - configuração compartilhada, comandos customizados e bootstrap E2E
│   │   ├── data                - dados de teste reutilizáveis (usuários, produtos)
│   │   └── helpers             - funções de asserção compartilhadas entre specs
│   └── tests                   - arquivos de spec de API e E2E
│       ├── api                 - specs de testes de API
│       │   ├── auth
│       │   ├── carts
│       │   ├── products
│       │   └── users
│       └── e2e                 - specs de testes end-to-end na loja
│           ├── admin-products
│           ├── admin-users
│           └── auth
└── docs                        - documentação do projeto e referências do ServeRest
    └── test-plans              - planos de teste que originam os specs implementados
        ├── api                 - planos para a suite de API
        │   ├── auth
        │   ├── carts
        │   ├── products
        │   └── users
        └── user-flows          - planos para a suite E2E
            ├── admin-products
            ├── admin-users
            └── auth
```

## Instruções de setup

### Pré-requisitos

- [Node.js](https://nodejs.org/) v24.16.0 (veja `.nvmrc`)
- [pnpm](https://pnpm.io/) (lockfile em `pnpm-lock.yaml`)

### Instalação

```bash
# Usar a versão do Node definida em .nvmrc (opcional, se usar nvm)
nvm use

# Instalar dependências
pnpm install
```

Não é necessário arquivo de ambiente. Os padrões estão em `cypress.config.js` e `cypress/support/config.js`:

| Alvo | URL padrão |
|---|---|
| Loja E2E | `https://front.serverest.dev` |
| API | `https://serverest.dev` |

Para sobrescrever a URL base da API em tempo de execução:

```bash
pnpm test:api -- --env apiUrl=https://serverest.dev
```

## Executando testes localmente

### Todos os specs (headless)

```bash
pnpm test
```

### Suite de API

```bash
pnpm test:api
```

### Suite E2E

```bash
pnpm test:e2e
```

### Cypress Test Runner (interativo)

```bash
pnpm test:open
```

### Spec individual

```bash
pnpm exec cypress run --spec "cypress/tests/e2e/auth/positive-authentication-login-logout.cy.js"
```

### Lint e formatação

```bash
pnpm lint
pnpm format
```

## Cobertura de testes

| Suite | Specs | Testes |
|---|---|---|
| API | 17 | 56 |
| E2E | 11 | 18 |
| **Total** | **28** | **74** |

<details>
<summary>Relatório de execução (última execução completa)</summary>

```
       Spec                                              Tests  Passing  Failing  Pending  Skipped
  ┌────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ ✔  api/auth/login.cy.js                     00:01        6        6        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/products/delete.cy.js                00:03        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/products/get-by-id.cy.js             00:01        2        2        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/products/list.cy.js                  795ms        1        1        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/products/register.cy.js              00:02        7        7        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/products/update.cy.js                00:02        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/users/delete.cy.js                   00:02        3        3        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/users/get-by-id.cy.js                979ms        2        2        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/users/list.cy.js                     747ms        1        1        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/users/register.cy.js                 00:01        7        7        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/users/update.cy.js                   00:01        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/cancel-purchase.cy.js          00:01        1        1        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/complete-cancel-negative.      00:01        4        4        -        -        - │
  │    cy.js                                                                                       │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/complete-purchase.cy.js        00:01        1        1        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/create.cy.js                   00:03        6        6        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/get-by-id.cy.js                00:01        2        2        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  api/carts/list.cy.js                     940ms        1        1        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-products/negative-registe      00:14        4        4        -        -        - │
  │    r-product.cy.js                                                                             │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-products/positive-list-an      00:04        1        1        -        -        - │
  │    d-delete-product.cy.js                                                                      │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-products/positive-list-pr      00:03        1        1        -        -        - │
  │    oduct.cy.js                                                                                 │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-products/positive-registe      00:05        1        1        -        -        - │
  │    r-product.cy.js                                                                             │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-users/negative-delete-own      00:03        1        1        -        -        - │
  │    -user.cy.js                                                                                 │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-users/positive-delete-use      00:04        1        1        -        -        - │
  │    r.cy.js                                                                                     │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-users/positive-list-users      00:03        1        1        -        -        - │
  │    .cy.js                                                                                      │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-users/positive-register-a      00:05        1        1        -        -        - │
  │    dmin-user.cy.js                                                                             │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/admin-users/positive-register-c      00:04        1        1        -        -        - │
  │    ommon-user.cy.js                                                                            │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/auth/negative-authentication-lo      00:06        5        5        -        -        - │
  │    gin.cy.js                                                                                   │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ✔  e2e/auth/positive-authentication-lo      00:03        1        1        -        -        - │
  │    gin-logout.cy.js                                                                            │
  └────────────────────────────────────────────────────────────────────────────────────────────────┘
    ✔  All specs passed!                        01:32       74       74        -        -        -
```

</details>

## Leitura complementar

- [`docs/GUIDELINES.md`](docs/GUIDELINES.md) - nomenclatura de describe, regras de POM, constantes de mensagens da API, ordem de imports
- [`docs/SERVEREST_DDD_MAP.md`](docs/SERVEREST_DDD_MAP.md) - visão geral do domínio ServeRest
- [`docs/SERVEREST_FRONTEND.md`](docs/SERVEREST_FRONTEND.md) - seletores e fluxos de UI para trabalho E2E
- [`docs/SERVEREST_BACKEND.md`](docs/SERVEREST_BACKEND.md) - referência da API para clientes e specs
- [`docs/test-plans/`](docs/test-plans/) - planos de teste fonte dos specs implementados
