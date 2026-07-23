# Diretrizes de Testes E2E e API

Derivado dos padrões de Page Object Model, cliente de API e módulos de dados usados neste projeto. Direcionado ao storefront [ServeRest](https://serverest.dev) (`front.serverest.dev`) para testes de UI e à API ServeRest (`serverest.dev`) para testes de API.

## Documentação da aplicação

Antes de implementar clientes de API, page objects ou testes, leia o mapa de domínio do ServeRest em [`docs/`](docs/):

| Documento | Use quando |
|---|---|
| [docs/SERVEREST_DDD_MAP.md](docs/SERVEREST_DDD_MAP.md) | Ponto de entrada - links para a documentação de backend e frontend |
| [docs/SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) | Clientes de API e specs de API - endpoints, autenticação, formatos de request/response, regras de domínio |
| [docs/SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) | Page objects e specs E2E - rotas de UI, seletores `data-testid`, mapeamento UI-para-API, fluxos end-to-end |

- **Clientes de API** (`cypress/api/`) - siga [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) para rotas, payloads, headers e códigos de status.
- **Page objects** (`cypress/pages/`) - siga [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) para telas, seletores e caminhos de navegação.
- **Testes** (`cypress/tests/`) - use ambos os documentos; fluxos E2E e jornadas do usuário estão em [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md); fluxos exclusivos de API e fixtures seguem [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md).

## Estrutura de arquivos

```
cypress/
├── api/                  # Modulos cliente de API (encapsulam cy.request; sem specs)
├── pages/                # Modulos Page Object Model (somente UI)
├── tests/
│   ├── e2e/              # Specs de UI (*.cy.js)
│   └── api/              # Specs de API (*.cy.js)
├── fixtures/             # Fixtures JSON estaticas (quando dados em arquivo forem necessarios)
├── support/
│   ├── config.js         # Arquivo de support + URL base da API (supportFile em cypress.config.js)
│   ├── data/             # Dados de teste compartilhados (credenciais, payloads)
│   ├── helpers/          # Helpers de assercao e autenticacao (auth-helper, admin-helper)
│   └── commands.js       # Comandos customizados do Cypress (ex.: wrappers cy.session)
└── …
cypress.config.js
docs/                     # Mapa de dominio ServeRest (leia antes de implementar clientes, POMs, testes)
├── SERVEREST_DDD_MAP.md  # Indice
├── SERVEREST_BACKEND.md  # Referencia da API
└── SERVEREST_FRONTEND.md # Loja e fluxos E2E
GUIDELINES.md
```

- Arquivos de spec de UI ficam em `cypress/tests/e2e/` e usam o sufixo `*.cy.js`.
- Arquivos de spec de API ficam em `cypress/tests/api/` e usam o sufixo `*.cy.js`.
- Page objects ficam em `cypress/pages/` e exportam uma classe ou objeto padrão com seletores e métodos de ação.
  - Cada POM expõe um mapa `elements` de getters (e métodos parametrizados) que retornam chains do Cypress via `cy.getByTestId()` ou `cy.contains()` quando não existe `data-testid` (ex.: `page.elements.emailInput.type(email)`).
- Clientes de API ficam em `cypress/api/` e exportam classes ou objetos que executam chamadas `cy.request()` e retornam chains do Cypress - sem `expect()` dentro dos clientes.
- Valores reutilizáveis (emails, senhas, payloads de produto) ficam em `cypress/support/data/`.
- URL base da API e configuração compartilhada ficam em `cypress/support/config.js`.
- Autenticação compartilhada ou setup transversal pertence a `cypress/support/commands.js`.

Configure o Cypress para encontrar specs em `cypress/tests/` (ex.: `specPattern: "cypress/tests/**/*.cy.js"` em `cypress.config.js`).

## Configuração

| Configuração | Local | Valor |
|---|---|---|
| UI `baseUrl` | `cypress.config.js` → `e2e.baseUrl` | `https://front.serverest.dev` |
| Support file | `cypress.config.js` → `e2e.supportFile` | `cypress/support/config.js` |
| API base URL | `cypress/support/config.js` (ou env) | `https://serverest.dev` |

Use caminhos relativos em `cy.visit()` (ex.: `"/"`) - `baseUrl` é definido em `cypress.config.js`. Clientes de API leem a URL base de `cypress/support/config.js` ou `Cypress.env('apiUrl')`.

## Imports

Ordene os imports em quatro grupos:

1. **Globais do Cypress** - nenhum import necessário; `describe`, `it`, `beforeEach`, `cy` e `expect` estão disponíveis globalmente nos arquivos de spec.

2. **Page objects** - imports padrão de `../../pages/` (ajuste a profundidade conforme a pasta):

   ```js
   import LoginPage from "../../pages/LoginPage";
   import ProductsPage from "../../pages/ProductsPage";
   ```

3. **Clientes de API** - imports padrão de `../../api/` em specs de API:

   ```js
   import LoginApi from "../../api/LoginApi";
   import ProductsApi from "../../api/ProductsApi";
   ```

4. **Helpers de asserção** - imports nomeados de `../../support/helpers/`:

   ```js
   import { verifyCartSummary } from "../../support/helpers/cart-helper";
   ```

5. **Dados de teste e config** - imports nomeados de `../../support/data/` e `../../support/config.js`:

   ```js
   import { API_BASE_URL } from "../../support/config";
   import { buildUserPayload, DEFAULT_PASSWORD } from "../../support/data/users";
   import { buildProductPayload } from "../../support/data/products";
   ```

Arquivos de support (`cypress/support/commands.js`) e clientes de API podem importar de `./config.js` e `./data/` usando as mesmas convenções.

## Elementos do page object

Consulte [docs/SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) para rotas de UI, inventário de telas e seletores `data-testid` antes de adicionar ou alterar um page object.

Entradas estáticas no mapa `elements` de um page object devem ser **getters** que retornam chains do Cypress via `cy.getByTestId()`. Entradas parametrizadas (ex.: linhas de tabela, botões com escopo) devem ser **métodos** que retornam chains do Cypress. Nunca armazene strings de seletor brutas em `elements`.

**Todas as consultas ao DOM pertencem a `elements`.** Métodos de ação (ex.: `login`, `deleteUser`, `register`) nunca devem chamar `cy.get()` ou `cy.getByTestId()` diretamente - apenas `this.elements.*`. Use `cy.contains()` dentro de métodos de `elements` quando o frontend não tiver `data-testid` (ex.: botões de exclusão com o rótulo "Excluir").

O comando customizado `cy.getByTestId(testId)` é definido em `cypress/support/commands.js` e consulta `[data-testid='…']`. Arquivos de spec também não devem chamar `cy.get()` ou `cy.getByTestId()` - use os `elements` do page object.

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

Use `page.elements.fieldName` (sem parênteses) para getters estáticos dentro de métodos do page object. Para elementos parametrizados, chame `page.elements.rowName(value)`. Nos specs, encadeie asserções diretamente na chain do Cypress retornada (ex.: `loginPage.elements.emailInput.should('be.visible')`).

Para fluxos de exclusão com escopo em uma linha de tabela:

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

## Estrutura de describe / setup / teste

Quando um arquivo de spec contém **vários testes** que compartilham pré-condições, use `beforeEach`:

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

Quando um arquivo de spec contém um **único teste**, não adicione um bloco `beforeEach` - mantenha o setup no corpo principal do teste:

```js
describe("E2E - Autenticação", () => {
  it("login e logout", () => {
    cy.visit("/");

    const loginPage = new LoginPage();
    // ...
  });
});
```

| Convenção | Exemplo |
|---|---|
| Nome do bloco describe (E2E) | `"E2E - {Título do teste}"` (ex.: `"E2E - Autenticação"`, `"E2E - Produtos (Cadastrar negativo)"`) |
| `beforeEach` | Apenas quando vários testes compartilham setup |
| Nome do teste (`it`) | Curto, orientado à funcionalidade (ex.: `"adiciona produto ao carrinho"`) |

### beforeEach - setup de autenticação

Quando um fluxo exige um usuário autenticado e o spec tem **vários testes**, centralize a autenticação em `beforeEach`. Para um spec com um único teste, faça o setup no início do corpo do teste.

**Specs que testam o fluxo de login** (`cypress/tests/e2e/auth/`) devem continuar usando `LoginPage` — o login via UI é o comportamento sob teste.

**Demais specs E2E** devem autenticar via API e injetar o token no `localStorage` antes de carregar a UI. O ServeRest front persiste sessão em `localStorage` (chaves `serverest/userToken`, `serverest/userEmail`, `serverest/userNome`) — não usa cookies. Use o helper `authenticateViaApi()` de `cypress/support/helpers/auth-helper.js` (ou o comando `cy.authenticateViaApi()`):

```js
import { createAdminUser, loginAsAdmin } from "../../support/helpers/admin-helper";
import { authenticateViaApi } from "../../support/helpers/auth-helper";

// Usuário criado na hora — login via API dentro do helper
createAdminUser().then((adminUser) => {
  authenticateViaApi(adminUser);
  cy.url().should("include", "/admin/home");
});

// Token já obtido (ex.: loginAsAdmin + setup via API)
loginAsAdmin().then(({ adminUser, token }) => {
  authenticateViaApi(adminUser, token);
  cy.url().should("include", "/admin/home");
});
```

O helper obtém o token com `POST /login` quando não informado e usa `cy.visit(..., { onBeforeLoad })` para definir o `localStorage` antes do app carregar — padrão recomendado pelo Cypress para login programático ([Custom Login Commands](https://docs.cypress.io/guides/end-to-end-testing/testing-your-app#Custom-Login-Commands)).

Para reutilizar sessão entre specs com as mesmas credenciais, envolva o setup em `cy.session()` ([cy.session](https://docs.cypress.io/api/commands/session)).

**Login via UI** (apenas em specs de autenticação):

```js
beforeEach(() => {
  const loginPage = new LoginPage();

  cy.visit("/");
  loginPage.login(DEFAULT_EMAIL, DEFAULT_PASSWORD);

  cy.url().should("include", "/admin/home");
});
```

**Token para requests de API** (specs de API, sem visitar a UI):

```js
beforeEach(() => {
  const loginApi = new LoginApi();

  loginApi.login(DEFAULT_EMAIL, DEFAULT_PASSWORD).then((response) => {
    cy.wrap(response.body.authorization).as("authToken");
  });
});
```

- Use caminhos relativos em `cy.visit()` - `baseUrl` aponta para o frontend do ServeRest.
- Use credenciais e builders de payload de `cypress/support/data/`.
- Confirme a navegação com `cy.url().should("include", "…")`.

## Arrange-Act-Assert

Todo teste em `cypress/tests/` deve seguir o padrão **Arrange-Act-Assert** (AAA):

1. **Arrange** - configure as pré-condições: dados de teste, instâncias de page object/cliente de API, navegação, autenticação e quaisquer aliases.
2. **Act** - execute o comportamento sob teste: ações do usuário via page objects ou chamadas de API via clientes.
3. **Assert** - verifique os resultados: estado da UI, navegação, status da response e body da response.

Separe as três fases com linhas em branco. Não use comentários `// Arrange`, `// Act` ou `// Assert` - os limites das fases devem ficar claros apenas pela estrutura e espaçamento.

**Exemplo E2E:**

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

**Exemplo de API:**

```js
describe("API - Produtos - Cadastrar", () => {
  const productsApi = new ProductsApi();

  const createProductResponseSuccess = "Cadastro realizado com sucesso";

  it("cadastra produto com todos os campos obrigatórios", () => {
    const productPayload = buildProductPayload({ /* … */ });

    loginAsAdmin().then(({ token }) => {
      productsApi.create(token, productPayload).then((createResponse) => {
        expect(createResponse.status).to.eq(201);
        expect(createResponse.body.message).to.eq(createProductResponseSuccess);
      });
    });
  });
});
```

- Não misture ações e asserções no mesmo bloco sem um limite de fase claro.
- Passos compartilhados de Arrange para vários testes pertencem a `beforeEach`; cada `it` ainda termina com Act e Assert no corpo do teste.
- Page objects e clientes de API executam os passos de Act; helpers e chamadas `expect()` pertencem ao Assert.

## Padrões do corpo do teste

### Instancie page objects ou clientes de API no topo

Crie uma instância por page ou cliente usado no fluxo antes de qualquer ação. Para specs com vários testes que compartilham as mesmas pages, declare instâncias de POM no nível do `describe` (elas não exigem comandos do Cypress). Mantenha chamadas `cy.*` apenas dentro de blocos `beforeEach` ou `it`.

```js
// E2E spec - POMs compartilhados no nivel describe
describe("E2E - Produtos (Cadastrar negativo)", () => {
  const adminHomePage = new AdminHomePage();
  const registerProductPage = new RegisterProductPage();

  beforeEach(() => {
    createAdminUser().then((adminUser) => {
      authenticateViaApi(adminUser);
      cy.url().should("include", "/admin/home");
      adminHomePage.openProductRegister();
    });
  });

  it("rejeita cadastro sem nome", () => {
    registerProductPage.fillForm({ nome: "", /* … */ });
    registerProductPage.submit();
    cy.url().should("include", "/admin/cadastrarprodutos");
  });
});
```

```js
// API spec - clientes e constantes de mensagem de resposta no nivel describe
const loginApi = new LoginApi();
const productsApi = new ProductsApi();

const createProductResponseSuccess = "Cadastro realizado com sucesso";
```

### Conduza o fluxo via page objects ou clientes de API

Testes de UI orquestram fluxos do usuário chamando métodos de page object - não chamadas brutas de `cy.get()` no spec:

```js
productsPage.openProductList();
productsPage.addProductToCart(productName);
cartPage.openCart();
cartPage.proceedToCheckout();
verifyCartSummary(productName, expectedTotal);
```

Testes de API chamam métodos de cliente - não `cy.request()` bruto no spec:

```js
productsApi.create(token, buildProductPayload({ nome: "Produto Teste" })).then((response) => {
  expect(response.status).to.eq(201);
  expect(response.body.message).to.eq(createProductResponseSuccess);
});
```

### Use dados de teste centralizados

- Credenciais de usuário e payloads de cadastro: constantes ou builders de `cypress/support/data/users.js`.
- Payloads de produto: builders de `cypress/support/data/products.js`.
- URLs de API e headers compartilhados: `cypress/support/config.js`.
- Admin para testes: crie via API com `buildAdminPayload()` (e-mail único via `uniqueEmail`) e os helpers `createAdminUser()` / `loginAsAdmin()` em `cypress/support/helpers/admin-helper.js`. Não use o admin seed do ambiente público (`fulano@qa.com`).

```js
import { buildAdminPayload } from "../../support/data/users";
import { createAdminUser, loginAsAdmin } from "../../support/helpers/admin-helper";

createAdminUser().then((adminUser) => {
  authenticateViaApi(adminUser);
});

loginAsAdmin().then(({ token, adminUser }) => {
  authenticateViaApi(adminUser, token);
  productsApi.create(token, productPayload);
});
```

```js
const productPayload = buildProductPayload({
  nome: "Produto Teste",
  preco: 520,
  descricao: "Descrição do produto",
  quantidade: 10,
});
```

### Repita ações com `for…of`

Quando a mesma ação se aplica a vários itens, itere sobre um array:

```js
for (const productName of productsToAdd) {
  productsPage.addProductToCart(productName);
}
```

## Padrões de cliente de API

Clientes de API ficam em `cypress/api/` e encapsulam `cy.request()` contra a API ServeRest. Consulte [docs/SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) para cada endpoint, regra de autenticação e payload de exemplo antes de adicionar ou alterar um cliente.

### Estrutura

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

### Convenções

- Um cliente por recurso ou grupo de rotas quando fizer sentido (ex.: `LoginApi.js`, `ProductsApi.js`).
- Clientes retornam chains do Cypress de `cy.request()`; specs (ou helpers) executam as asserções.
- Declare strings de mensagem de response da API como constantes imediatamente após as declarações de clientes de API em cada spec, separadas por uma linha em branco. Referencie essas constantes em asserções `expect(response.body.message)`.
- Crie usuários/produtos de teste via métodos `POST` do cliente no teste ou em `beforeEach`, e faça cleanup com `DELETE` quando o ambiente compartilhado exigir.
- Reutilize comandos customizados em `support/commands.js` para cache de sessão/token em vez de duplicar boilerplate de login entre specs.

## Page objects vs helpers de asserção

Um page object **nunca** deve chamar `expect()` ou encadear `.should()` para asserções de teste. Page objects expõem apenas seletores e ações do usuário - cliques, digitação, navegação e leituras que retornam chains do Cypress.

Um cliente de API **nunca** deve chamar `expect()` - ele executa requests e retorna apenas chains de response.

Lógica de asserção (funções como `verifyCartSummary`) pertence a arquivos helper em `cypress/support/helpers/`. Helpers executam as chamadas `.should()` / `expect()`. Specs importam e chamam helpers diretamente; não adicione métodos verify/assert a classes de page object ou cliente de API.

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

## Asserções

### Visibilidade de elemento via elements do page object

Quando uma asserção pontual for suficiente, encadeie diretamente no getter do elemento no spec:

```js
checkoutPage.elements.successMessage.should("be.visible");
```

Para verificação reutilizável ou em vários passos, use um helper em `cypress/support/helpers/` em vez de adicionar métodos ao page object.

### Navegação

Combine verificações de URL após ações de navegação:

```js
cartPage.openCart();
cy.url().should("include", "/carrinho");
```

- Use `cy.url().should("include", "…")` para verificação pós-navegação.
- Evite codificar a origem completa - confie em `baseUrl` para rotas de UI.

### Responses de API

Faça asserções no spec (ou em um helper) após chamar um cliente de API:

```js
loginApi.login(email, password).then((response) => {
  expect(response.status).to.eq(200);
  expect(response.body.message).to.eq(loginResponseSuccess);
});
```

## Formatação

Regras do projeto vêm de [`biome.json`](biome.json):

| Configuração | Valor |
|---|---|
| Indentação | 2 espaços |
| Finais de linha | LF |
| Newline final | Obrigatório |
| Aspas | Duplas |
| Vírgulas finais | Todas (estruturas multilinha) |
| Ponto e vírgula | Sempre |

O Biome aplica as opções de formatador JavaScript acima. Execute na raiz do projeto:

```bash
pnpm exec biome check --write .
pnpm exec biome format --write .
```

Observado nos arquivos de spec:

- Linha em branco entre as fases Arrange, Act e Assert (veja [Arrange-Act-Assert](#arrange-act-assert)).
- Siga a indentação e o estilo de aspas das pages e clientes de API existentes.

## Relação com planos de teste

Planos de fluxo de usuário (quando presentes em `plans/user-flows/` ou em documentação equivalente do desafio) descrevem pré-requisitos, datasets e ações passo a passo. Arquivos de spec devem espelhar esses passos: mesmos payloads, mesma sequência de navegação, mesmos critérios de sucesso.

Domínios do ServeRest a cobrir:

| Domínio | UI (`tests/e2e/`) | API (`tests/api/`) |
|---|---|---|
| Autenticação | Login, logout | `POST /login` |
| Usuários | Gerenciamento de usuários admin | `GET/POST/PUT/DELETE /usuarios` |
| Produtos | Listagem e CRUD de produtos | `GET/POST/PUT/DELETE /produtos` |
| Carrinhos | Fluxos de carrinho e checkout | `GET/POST /carrinhos`, `POST …/comprar`, `DELETE …/cancelar-compra` |

## Checklist para novos specs

- [ ] Documentação relevante revisada: [SERVEREST_BACKEND.md](docs/SERVEREST_BACKEND.md) para trabalho de API; [SERVEREST_FRONTEND.md](docs/SERVEREST_FRONTEND.md) para UI e fluxos E2E.
- [ ] Corpo do teste segue Arrange-Act-Assert com separação clara de fases (apenas linhas em branco; sem comentários AAA).
- [ ] Specs de UI em `cypress/tests/e2e/` com sufixo `.cy.js`; specs de API em `cypress/tests/api/` com sufixo `.cy.js`.
- [ ] Specs E2E usam `describe("E2E - …")` com um título de teste descritivo.
- [ ] Login/navegação compartilhados em `beforeEach` apenas quando o spec tem vários testes; caso contrário, mantenha o setup no corpo do teste.
- [ ] Page objects ou clientes de API instanciados no nível do `describe` quando compartilhados entre testes, ou no início do corpo do teste para specs com um único teste.
- [ ] Specs de API declaram constantes de mensagem de response após as declarações de clientes de API.
- [ ] Entradas estáticas de `elements` em page objects são getters que retornam chains do Cypress; entradas parametrizadas são métodos. Nunca armazene strings de seletor brutas.
- [ ] Sem `cy.get()` ou `cy.getByTestId()` em métodos de ação de page object - todas as consultas ao DOM ficam em `elements`.
- [ ] Sem `cy.get()` ou `cy.getByTestId()` brutos em specs de UI - use page objects.
- [ ] Sem `cy.request()` bruto em specs de API - delegue a clientes de API em `cypress/api/`.
- [ ] Sem `expect()` / `.should()` em page objects ou clientes de API - use helpers em `cypress/support/helpers/` ou faça asserções nos specs.
- [ ] Dados de teste de constantes/builders em `cypress/support/data/`; JSON estático apenas em `cypress/fixtures/` quando necessário.
- [ ] Navegação de UI confirmada com `cy.url().should()`; resultados de API verificados com `expect(response.…)`.
- [ ] Passos do fluxo alinhados ao plano correspondente ou requisito do desafio.
- [ ] Arquivo formatado com Biome (`pnpm exec biome check --write .` na raiz do projeto).
