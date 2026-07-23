# ServeRest Backend - Mapa de Domínio (DDD)

Introdução à API REST [ServeRest](https://github.com/ServeRest/ServeRest). Aplicação Express.js com NeDB (armazenamento JSON baseado em arquivos). A documentação interativa fica em `/` (Swagger UI).

Para a interface da loja e os fluxos end-to-end, consulte [SERVEREST_FRONTEND.md](./SERVEREST_FRONTEND.md).

**URLs base**

| Ambiente | URL |
|---|---|
| Online | `https://serverest.dev` |
| Local (padrão) | `http://localhost:3000` |

---

## Mapa de contextos

```mermaid
flowchart LR
  subgraph Platform["Platform Context"]
    Docs["Swagger UI /version"]
  end

  subgraph IAM["Identity & Access"]
    Login["POST /login"]
    Auth["JWT Bearer token"]
  end

  subgraph Users["User Management"]
    Usuarios["/usuarios"]
  end

  subgraph Catalog["Product Catalog"]
    Produtos["/produtos"]
  end

  subgraph Ordering["Ordering / Cart"]
    Carrinhos["/carrinhos"]
  end

  IAM --> Users
  IAM --> Catalog
  IAM --> Ordering
  Users --> Ordering
  Catalog --> Ordering
  Platform --> IAM
  Platform --> Users
  Platform --> Catalog
  Platform --> Ordering
```

| Contexto delimitado | Responsabilidade | Persistência |
|---|---|---|
| **Platform** | Documentação da API, informações de versão, assets estáticos | - |
| **Identity & Access** | Login, emissão e validação de JWT | Embutido no payload do JWT |
| **User Management** | Registro e CRUD de usuários | `src/data/usuarios.db` |
| **Product Catalog** | CRUD de produtos e estoque | `src/data/produtos.db` |
| **Ordering** | Ciclo de vida do carrinho, reserva de estoque | `src/data/carrinhos.db` |

**Mapeamento de camadas (codebase)**

| Camada DDD | Localização no ServeRest |
|---|---|
| Interface (API) | `src/routes/*`, `src/controllers/*` |
| Application | Controllers orquestram services |
| Domain | Regras de negócio em services + constants |
| Infrastructure | Datastores NeDB, JWT, middlewares |

Registro de rotas em `src/app.js`:

```159:162:ServeRest/src/app.js
app.use('/login', require('./routes/login-route'))
app.use('/usuarios', require('./routes/usuarios-route'))
app.use('/produtos', require('./routes/produtos-route'))
app.use('/carrinhos', require('./routes/carrinhos-route'))
```

---

## Preocupações transversais

### Autenticação

JWT assinado com uma chave privada fixa. O payload do token contém `email` e `password` (texto puro). Expiração padrão: **600 segundos**.

```9:16:ServeRest/src/services/auth-service.js
function createToken (emailSenha) {
  return jwt.sign(emailSenha, PRIVATE_KEY, { expiresIn: `${conf.tokenTimeout}s` })
}

function verifyToken (authorization) {
  return jwt.verify(authorization.split(' ')[1], PRIVATE_KEY, (err, decode) => (decode === undefined ? err : decode))
}
```

**Formato do header:** `Authorization: Bearer <token>`

| Middleware | Usado em | Regra |
|---|---|---|
| `checkAdm` | `POST/PUT/DELETE /produtos` | Token válido + `administrador: "true"` |
| `checkToken` | `POST /carrinhos`, checkout/cancelamento de carrinho | Apenas token válido |

### Matriz de autorização

| Endpoint | Autenticação necessária | Admin necessário |
|---|---|---|
| `POST /login` | Não | Não |
| `/usuarios/*` | Não | Não |
| `GET /produtos`, `GET /produtos/:id` | Não | Não |
| `POST/PUT/DELETE /produtos` | Sim | Sim |
| `GET /carrinhos`, `GET /carrinhos/:id` | Não | Não |
| `POST /carrinhos` | Sim | Não |
| `DELETE /carrinhos/concluir-compra` | Sim | Não |
| `DELETE /carrinhos/cancelar-compra` | Sim | Não |

### Query strings

Endpoints de listagem aceitam filtros como parâmetros de query. Os campos `nome`, `password` e `descricao` usam correspondência por **regex case-insensitive**; os demais campos usam correspondência exata.

### Dados iniciais (pré-carregados)

| Entidade | Exemplo |
|---|---|
| Usuário admin | `fulano@qa.com` / `teste`, `_id`: `0uxuPY0cbmQhpEz1`, `administrador`: `"true"` |
| Produto | `Logitech MX Vertical`, `_id`: `BeeJh5lz3k6kSIzA`, `preco`: 470, `quantidade`: 381 |

Os dados online são resetados diariamente; os dados locais são resetados ao reiniciar.

---

## Contexto de plataforma

Endpoints para documentação e metadados - sem lógica de negócio.

| Método | Caminho | Descrição |
|---|---|---|
| `GET` | `/` | Swagger UI (idioma padrão `pt-BR`; `?lang=en\|es`) |
| `GET` | `/swagger.json` | Especificação OpenAPI (`?lang=pt-BR\|en\|es`) |
| `GET` | `/version` | Versão da aplicação |
| `GET` | `/swagger-sw.js` | Service worker para docs |
| `GET` | `/favicon.ico`, `/flags/*`, `/images/*` | Assets estáticos |
| `GET` | `/status` | Monitor de CPU/memória/RPS (**apenas local**) |

**Exemplo - versão**

```http
GET /version HTTP/1.1
Host: serverest.dev
```

```json
{
    "version": "2.x.x"
}
```

Métodos não suportados em qualquer caminho retornam **405** com uma mensagem apontando para a documentação.

---

## Contexto de Identidade e Acesso

### Agregado: Sessão (via JWT)

| Conceito | Detalhes |
|---|---|
| **Entity** | Sessão autenticada (JWT stateless) |
| **Value objects** | `email`, `password` |
| **Invariant** | As credenciais devem corresponder a um usuário existente |

### API

#### `POST /login`

Autentica um usuário e retorna um token Bearer.

**Requisição**

```http
POST /login HTTP/1.1
Host: serverest.dev
Content-Type: application/json

{
    "email": "fulano@qa.com",
    "password": "teste"
}
```

**Resposta `200`**

```json
{
    "message": "Login realizado com sucesso",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Resposta `401`**

```json
{
    "message": "Email e/ou senha inválidos"
}
```

Login controller:

```8:17:ServeRest/src/controllers/login-controller.js
exports.post = async (req, res) => {
  const userExists = await usuariosService.existeUsuario(req.body)
  if (!userExists) {
    return res.status(401).send({ message: constant.LOGIN_FAIL })
  }

  const token = authService.createToken(req.body)
  const authorization = conf.semBearer ? token : `Bearer ${token}`
  return res.status(200).send({ message: constant.LOGIN_SUCCESS, authorization })
}
```

### Fluxo da API: Autenticar

1. Registre um usuário (`POST /usuarios`) ou use as credenciais iniciais.
2. `POST /login` com `email` e `password`.
3. Armazene `authorization` da resposta.
4. Envie em rotas protegidas: `Authorization: Bearer <token>`.

---

## Contexto de Gestão de Usuários

### Agregado: Usuário

| Campo | Tipo | Observações |
|---|---|---|
| `_id` | string (16 chars) | Gerado pelo NeDB |
| `nome` | string | Obrigatório |
| `email` | string | Único, e-mail válido |
| `password` | string | Armazenado em texto puro |
| `administrador` | string | `"true"` ou `"false"` - **não** é boolean JSON |

**Invariantes**

- O e-mail deve ser único.
- Não é possível excluir um usuário que possui carrinho ativo.
- `PUT` faz upsert: retorna `201` se o ID não existia, `200` se foi atualizado.

### API

| Método | Caminho | Auth | Descrição |
|---|---|---|---|
| `GET` | `/usuarios` | Não | Listar/filtrar usuários |
| `GET` | `/usuarios/:id` | Não | Obter um usuário |
| `POST` | `/usuarios` | Não | Registrar usuário |
| `PUT` | `/usuarios/:id` | Não | Criar ou atualizar por ID |
| `DELETE` | `/usuarios/:id` | Não | Excluir usuário |

#### `POST /usuarios` - Registrar

**Requisição**

```json
{
    "nome": "Fulano da Silva",
    "email": "beltrano@qa.com.br",
    "password": "teste",
    "administrador": "true"
}
```

**Resposta `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "jogfODIlXsqxNFS2"
}
```

**Resposta `400`** (e-mail duplicado)

```json
{
    "message": "Este email já está sendo usado"
}
```

#### `GET /usuarios` - Listar com filtros

**Requisição**

```http
GET /usuarios?email=fulano@qa.com&administrador=true HTTP/1.1
```

**Resposta `200`**

```json
{
    "quantidade": 1,
    "usuarios": [
        {
            "nome": "Fulano da Silva",
            "email": "fulano@qa.com",
            "password": "teste",
            "administrador": "true",
            "_id": "0uxuPY0cbmQhpEz1"
        }
    ]
}
```

#### `GET /usuarios/:id` - Obter um

**Resposta `200`**: objeto de usuário único (mesmo formato do item da lista).

**Resposta `400`**

```json
{
    "message": "Usuário não encontrado"
}
```

#### `PUT /usuarios/:id` - Atualizar

Mesmo corpo do `POST`. Retorna `200` com `{ "message": "Registro alterado com sucesso" }` ou `201` se o ID foi criado.

#### `DELETE /usuarios/:id`

**Resposta `200`**

```json
{
    "message": "Registro excluído com sucesso"
}
```

**Resposta `400`** (usuário possui carrinho)

```json
{
    "message": "Não é permitido excluir usuário com carrinho cadastrado",
    "idCarrinho": "qbMqntef4iTOwWfg"
}
```

### Fluxo da API: Registrar e gerenciar usuários

1. `POST /usuarios` para criar um usuário.
2. `GET /usuarios` ou `GET /usuarios/:id` para inspecionar.
3. `PUT /usuarios/:id` para atualizar perfil ou flag de admin.
4. `DELETE /usuarios/:id` - falha se o usuário possui um carrinho.

---

## Contexto de Catálogo de Produtos

### Agregado: Produto

| Campo | Tipo | Observações |
|---|---|---|
| `_id` | string (16 chars) | Gerado pelo NeDB |
| `nome` | string | Único após trim |
| `preco` | integer | Positivo |
| `descricao` | string | Obrigatório |
| `quantidade` | integer | Estoque; >= 0 |
| `imagem` | string | Opcional |

**Invariantes**

- O nome do produto deve ser único (após trim).
- Mutações exigem token de admin.
- Não é possível excluir um produto referenciado em qualquer carrinho.
- O estoque é decrementado ao adicionar ao carrinho; restaurado ao cancelar o carrinho.

### API

| Método | Caminho | Auth | Admin | Descrição |
|---|---|---|---|---|
| `GET` | `/produtos` | Não | - | Listar/filtrar produtos |
| `GET` | `/produtos/:id` | Não | - | Obter um produto |
| `POST` | `/produtos` | Sim | Sim | Criar produto |
| `PUT` | `/produtos/:id` | Sim | Sim | Atualizar ou upsert |
| `DELETE` | `/produtos/:id` | Sim | Sim | Excluir produto |

Rotas protegidas (`src/routes/produtos-route.js`):

```13:15:ServeRest/src/routes/produtos-route.js
router.post('/', authentication.checkAdm, validateSchema(model.schemaPost), controller.post)
router.delete('/:id', authentication.checkAdm, validateSchema(model.schemaDelete), controller.delete)
router.put('/:id', authentication.checkAdm, validateSchema(model.schemaPut), controller.put)
```

#### `GET /produtos` - Listar

**Resposta `200`**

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

#### `POST /produtos` - Criar (admin)

**Requisição**

```http
POST /produtos HTTP/1.1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "nome": "Logitech MX Vertical",
    "preco": 470,
    "descricao": "Mouse",
    "quantidade": 381
}
```

**Resposta `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "BeeJh5lz3k6kSIzA"
}
```

**Resposta `403`** (token de não-admin)

```json
{
    "message": "Rota exclusiva para administradores"
}
```

#### `GET /produtos/:id` - Obter um

**Resposta `400`**

```json
{
    "message": "Produto não encontrado"
}
```

#### `DELETE /produtos/:id`

**Resposta `400`** (produto em carrinho)

```json
{
    "message": "Não é permitido excluir produto que faz parte de carrinho",
    "idCarrinhos": ["qbMqntef4iTOwWfg"]
}
```

### Fluxo da API: Admin gerencia catálogo

1. Registre usuário admin (`administrador: "true"`) ou use o admin inicial.
2. `POST /login` - obtenha token Bearer.
3. `POST /produtos` para adicionar itens.
4. `GET /produtos` (público) para navegar.
5. `PUT /produtos/:id` ou `DELETE /produtos/:id` conforme necessário.

---

## Contexto de Pedidos (Carrinhos)

### Agregado: Carrinho

| Campo | Tipo | Observações |
|---|---|---|
| `_id` | string | ID do carrinho |
| `idUsuario` | string | Proprietário (do token) |
| `produtos` | array | `{ idProduto, quantidade, precoUnitario }` |
| `precoTotal` | integer | Soma dos totais das linhas |
| `quantidadeTotal` | integer | Soma das quantidades |

**Invariantes**

- Um carrinho por usuário.
- Sem `idProduto` duplicado no mesmo carrinho.
- O estoque deve ser suficiente na criação do carrinho.
- Criar um carrinho **reserva** estoque (decrementa `quantidade` do produto).
- **Cancelar** (`DELETE /cancelar-compra`): exclui o carrinho e **restaura** o estoque.
- **Concluir** (`DELETE /concluir-compra`): exclui o carrinho; estoque permanece deduzido (compra finalizada).

Lógica de criação de carrinho:

```20:43:ServeRest/src/controllers/carrinhos-controller.js
exports.post = async (req, res) => {
  const { idUsuario, possuiCarrinho } = await service.usuarioJaPossuiCarrinho(req.headers.authorization)
  if (possuiCarrinho) {
    return res.status(400).send({ message: constant.LIMIT_JUST_ONE_CART })
  }
  // ... validate duplicates, stock, compute totals ...
  const dadosCadastrados = await service.criarCarrinho(carrinho)
  res.status(201).send({ message: constant.POST_SUCCESS, _id: dadosCadastrados._id })
}
```

### API

| Método | Caminho | Auth | Descrição |
|---|---|---|---|
| `GET` | `/carrinhos` | Não | Listar/filtrar carrinhos |
| `GET` | `/carrinhos/:id` | Não | Obter um carrinho |
| `POST` | `/carrinhos` | Sim | Criar carrinho (reserva estoque) |
| `DELETE` | `/carrinhos/concluir-compra` | Sim | Concluir compra |
| `DELETE` | `/carrinhos/cancelar-compra` | Sim | Cancelar carrinho (restaura estoque) |

> A ordem das rotas importa: `concluir-compra` e `cancelar-compra` são registradas antes de `/:id` para evitar colisão de parâmetros.

#### `POST /carrinhos` - Criar carrinho

**Requisição**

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

**Resposta `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "qbMqntef4iTOwWfg"
}
```

**Resposta `400`** - produto duplicado no payload

```json
{
    "message": "Não é permitido possuir produto duplicado",
    "idProdutosDuplicados": ["BeeJh5lz3k6kSIzA"]
}
```

**Resposta `400`** - estoque insuficiente

```json
{
    "message": "Produto não possui quantidade suficiente",
    "item": {
        "index": 0,
        "idProduto": "BeeJh5lz3k6kSIzA",
        "quantidade": 500,
        "quantidadeEstoque": 381
    }
}
```

#### `GET /carrinhos/:id` - Obter carrinho

**Resposta `200`**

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

#### `DELETE /carrinhos/concluir-compra` - Concluir compra

**Requisição**

```http
DELETE /carrinhos/concluir-compra HTTP/1.1
Authorization: Bearer <token>
```

**Resposta `200`** (carrinho encontrado)

```json
{
    "message": "Registro excluído com sucesso"
}
```

**Resposta `200`** (sem carrinho)

```json
{
    "message": "Não foi encontrado carrinho para esse usuário"
}
```

O estoque **não** é restaurado - a compra é considerada finalizada.

#### `DELETE /carrinhos/cancelar-compra` - Cancelar carrinho

**Resposta `200`** (carrinho encontrado)

```json
{
    "message": "Registro excluído com sucesso. Estoque dos produtos reabastecido"
}
```

As quantidades de estoque são restauradas aos níveis anteriores ao carrinho.

### Fluxo da API: Consultar carrinhos (relatórios)

1. `GET /carrinhos` com filtros opcionais: `_id`, `precoTotal`, `quantidadeTotal`, `idUsuario`.
2. `GET /carrinhos/:id` para um snapshot específico de carrinho.

Nenhuma autenticação necessária para operações de leitura.

---

## Referência completa de endpoints

### API de negócio (16 operações)

| # | Método | Caminho | Auth | Códigos de status |
|---|---|---|---|---|
| 1 | `POST` | `/login` | - | 200, 401, 400 |
| 2 | `GET` | `/usuarios` | - | 200, 400 |
| 3 | `GET` | `/usuarios/:id` | - | 200, 400 |
| 4 | `POST` | `/usuarios` | - | 201, 400 |
| 5 | `PUT` | `/usuarios/:id` | - | 200, 201, 400 |
| 6 | `DELETE` | `/usuarios/:id` | - | 200, 400 |
| 7 | `GET` | `/produtos` | - | 200, 400 |
| 8 | `GET` | `/produtos/:id` | - | 200, 400 |
| 9 | `POST` | `/produtos` | Admin | 201, 400, 401, 403 |
| 10 | `PUT` | `/produtos/:id` | Admin | 200, 201, 400, 401, 403 |
| 11 | `DELETE` | `/produtos/:id` | Admin | 200, 400, 401, 403 |
| 12 | `GET` | `/carrinhos` | - | 200, 400 |
| 13 | `GET` | `/carrinhos/:id` | - | 200, 400 |
| 14 | `POST` | `/carrinhos` | Token | 201, 400, 401 |
| 15 | `DELETE` | `/carrinhos/concluir-compra` | Token | 200, 401 |
| 16 | `DELETE` | `/carrinhos/cancelar-compra` | Token | 200, 401 |

### API de plataforma

| Método | Caminho | Descrição |
|---|---|---|
| `GET` | `/` | Swagger UI |
| `GET` | `/swagger.json` | OpenAPI JSON |
| `GET` | `/version` | Payload de versão |
| `GET` | `/swagger-sw.js` | Service worker da documentação |
| `GET` | `/status` | Monitor de performance local |

---

## Respostas de erro comuns

| HTTP | Mensagem | Quando |
|---|---|---|
| 400 | Erros de validação (por campo, em português) | Incompatibilidade de schema |
| 401 | `Token de acesso ausente, inválido, expirado ou usuário do token não existe mais` | Bearer ausente/inválido |
| 403 | `Rota exclusiva para administradores` | Não-admin em mutações de produto |
| 405 | Mensagem de método não permitido | Combinação verbo/caminho não suportada |
| 408 | `Timeout da requisição atingido` | Timeout da requisição |
| 413 | `Payload too large` | Corpo muito grande |

Mensagens de domínio estão em `src/utils/constants.js` (ex.: `EMAIL_ALREADY_USED`, `INSUFFICIENT_STOCK`, `LIMIT_JUST_ONE_CART`).

---

## Início rápido (apenas API)

```bash
# 1. Start locally
npx serverest@latest

# 2. Open docs
open http://localhost:3000

# 3. Login with seed admin
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"fulano@qa.com","password":"teste"}'

# 4. List products
curl http://localhost:3000/produtos

# 5. Create cart (replace TOKEN)
curl -X POST http://localhost:3000/carrinhos \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"produtos":[{"idProduto":"BeeJh5lz3k6kSIzA","quantidade":1}]}'
```

---

## Estrutura de código (ServeRest)

```
ServeRest/src/
├── app.js                 # Express app, middleware, route mounting
├── routes/                # HTTP route definitions
├── controllers/           # Request/response orchestration
├── services/              # Domain + persistence logic
├── models/                # Joi validation schemas
├── middlewares/           # Auth, rate limit, error handling
├── data/                  # NeDB seed databases (*.db)
└── swagger/               # Localized Swagger UI assets
```

Para exploração interativa, use o Swagger UI em `/` ou o arquivo OpenAPI em `/swagger.json`.
