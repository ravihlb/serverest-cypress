# ServeRest Backend - Domain Map (DDD)

Introduction to the [ServeRest](https://github.com/ServeRest/ServeRest) REST API. Express.js application backed by NeDB (file-based JSON storage). Interactive docs live at `/` (Swagger UI).

For the storefront UI and end-to-end flows, see [SERVEREST_FRONTEND.md](./SERVEREST_FRONTEND.md).

**Base URLs**

| Environment | URL |
|---|---|
| Online | `https://serverest.dev` |
| Local (default) | `http://localhost:3000` |

---

## Context map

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

| Bounded context | Responsibility | Persistence |
|---|---|---|
| **Platform** | API docs, version info, static assets | - |
| **Identity & Access** | Login, JWT issuance and validation | Embedded in JWT payload |
| **User Management** | User registration and CRUD | `src/data/usuarios.db` |
| **Product Catalog** | Product CRUD and stock | `src/data/produtos.db` |
| **Ordering** | Cart lifecycle, stock reservation | `src/data/carrinhos.db` |

**Layer mapping (codebase)**

| DDD layer | ServeRest location |
|---|---|
| Interface (API) | `src/routes/*`, `src/controllers/*` |
| Application | Controllers orchestrate services |
| Domain | Business rules in services + constants |
| Infrastructure | NeDB datastores, JWT, middlewares |

Route registration in `src/app.js`:

```159:162:ServeRest/src/app.js
app.use('/login', require('./routes/login-route'))
app.use('/usuarios', require('./routes/usuarios-route'))
app.use('/produtos', require('./routes/produtos-route'))
app.use('/carrinhos', require('./routes/carrinhos-route'))
```

---

## Cross-cutting concerns

### Authentication

JWT signed with a fixed private key. Token payload contains `email` and `password` (plain text). Default expiry: **600 seconds**.

```9:16:ServeRest/src/services/auth-service.js
function createToken (emailSenha) {
  return jwt.sign(emailSenha, PRIVATE_KEY, { expiresIn: `${conf.tokenTimeout}s` })
}

function verifyToken (authorization) {
  return jwt.verify(authorization.split(' ')[1], PRIVATE_KEY, (err, decode) => (decode === undefined ? err : decode))
}
```

**Header format:** `Authorization: Bearer <token>`

| Middleware | Used on | Rule |
|---|---|---|
| `checkAdm` | `POST/PUT/DELETE /produtos` | Valid token + `administrador: "true"` |
| `checkToken` | `POST /carrinhos`, cart checkout/cancel | Valid token only |

### Authorization matrix

| Endpoint | Auth required | Admin required |
|---|---|---|
| `POST /login` | No | No |
| `/usuarios/*` | No | No |
| `GET /produtos`, `GET /produtos/:id` | No | No |
| `POST/PUT/DELETE /produtos` | Yes | Yes |
| `GET /carrinhos`, `GET /carrinhos/:id` | No | No |
| `POST /carrinhos` | Yes | No |
| `DELETE /carrinhos/concluir-compra` | Yes | No |
| `DELETE /carrinhos/cancelar-compra` | Yes | No |

### Query strings

List endpoints accept filters as query params. Fields `nome`, `password`, and `descricao` use **case-insensitive regex** matching; other fields use exact match.

### Seed data (pre-loaded)

| Entity | Example |
|---|---|
| Admin user | `fulano@qa.com` / `teste`, `_id`: `0uxuPY0cbmQhpEz1`, `administrador`: `"true"` |
| Product | `Logitech MX Vertical`, `_id`: `BeeJh5lz3k6kSIzA`, `preco`: 470, `quantidade`: 381 |

Online data resets daily; local data resets on restart.

---

## Platform context

Endpoints for documentation and metadata - no business logic.

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Swagger UI (default lang `pt-BR`; `?lang=en\|es`) |
| `GET` | `/swagger.json` | OpenAPI spec (`?lang=pt-BR\|en\|es`) |
| `GET` | `/version` | App version |
| `GET` | `/swagger-sw.js` | Service worker for docs |
| `GET` | `/favicon.ico`, `/flags/*`, `/images/*` | Static assets |
| `GET` | `/status` | CPU/memory/RPS monitor (**local only**) |

**Example - version**

```http
GET /version HTTP/1.1
Host: serverest.dev
```

```json
{
    "version": "2.x.x"
}
```

Unsupported methods on any path return **405** with a message pointing to the docs.

---

## Identity & Access context

### Aggregate: Session (via JWT)

| Concept | Details |
|---|---|
| **Entity** | Authenticated session (stateless JWT) |
| **Value objects** | `email`, `password` |
| **Invariant** | Credentials must match an existing user |

### API

#### `POST /login`

Authenticates a user and returns a Bearer token.

**Request**

```http
POST /login HTTP/1.1
Host: serverest.dev
Content-Type: application/json

{
    "email": "fulano@qa.com",
    "password": "teste"
}
```

**Response `200`**

```json
{
    "message": "Login realizado com sucesso",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response `401`**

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

### API flow: Authenticate

1. Register a user (`POST /usuarios`) or use seed credentials.
2. `POST /login` with `email` and `password`.
3. Store `authorization` from the response.
4. Send it on protected routes: `Authorization: Bearer <token>`.

---

## User Management context

### Aggregate: User

| Field | Type | Notes |
|---|---|---|
| `_id` | string (16 chars) | NeDB-generated |
| `nome` | string | Required |
| `email` | string | Unique, valid email |
| `password` | string | Stored in plain text |
| `administrador` | string | `"true"` or `"false"` - **not** JSON boolean |

**Invariants**

- Email must be unique.
- Cannot delete a user who has an active cart.
- `PUT` upserts: returns `201` if ID did not exist, `200` if updated.

### API

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/usuarios` | No | List/filter users |
| `GET` | `/usuarios/:id` | No | Get one user |
| `POST` | `/usuarios` | No | Register user |
| `PUT` | `/usuarios/:id` | No | Create or update by ID |
| `DELETE` | `/usuarios/:id` | No | Delete user |

#### `POST /usuarios` - Register

**Request**

```json
{
    "nome": "Fulano da Silva",
    "email": "beltrano@qa.com.br",
    "password": "teste",
    "administrador": "true"
}
```

**Response `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "jogfODIlXsqxNFS2"
}
```

**Response `400`** (duplicate email)

```json
{
    "message": "Este email já está sendo usado"
}
```

#### `GET /usuarios` - List with filters

**Request**

```http
GET /usuarios?email=fulano@qa.com&administrador=true HTTP/1.1
```

**Response `200`**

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

#### `GET /usuarios/:id` - Get one

**Response `200`**: single user object (same shape as list item).

**Response `400`**

```json
{
    "message": "Usuário não encontrado"
}
```

#### `PUT /usuarios/:id` - Update

Same body as `POST`. Returns `200` with `{ "message": "Registro alterado com sucesso" }` or `201` if the ID was created.

#### `DELETE /usuarios/:id`

**Response `200`**

```json
{
    "message": "Registro excluído com sucesso"
}
```

**Response `400`** (user has cart)

```json
{
    "message": "Não é permitido excluir usuário com carrinho cadastrado",
    "idCarrinho": "qbMqntef4iTOwWfg"
}
```

### API flow: Register and manage users

1. `POST /usuarios` to create a user.
2. `GET /usuarios` or `GET /usuarios/:id` to inspect.
3. `PUT /usuarios/:id` to update profile or admin flag.
4. `DELETE /usuarios/:id` - fails if the user owns a cart.

---

## Product Catalog context

### Aggregate: Product

| Field | Type | Notes |
|---|---|---|
| `_id` | string (16 chars) | NeDB-generated |
| `nome` | string | Unique after trim |
| `preco` | integer | Positive |
| `descricao` | string | Required |
| `quantidade` | integer | Stock; >= 0 |
| `imagem` | string | Optional |

**Invariants**

- Product name must be unique (trimmed).
- Mutations require admin token.
- Cannot delete a product referenced in any cart.
- Stock is decremented when added to a cart; restored on cart cancel.

### API

| Method | Path | Auth | Admin | Description |
|---|---|---|---|---|
| `GET` | `/produtos` | No | - | List/filter products |
| `GET` | `/produtos/:id` | No | - | Get one product |
| `POST` | `/produtos` | Yes | Yes | Create product |
| `PUT` | `/produtos/:id` | Yes | Yes | Update or upsert |
| `DELETE` | `/produtos/:id` | Yes | Yes | Delete product |

Protected routes (`src/routes/produtos-route.js`):

```13:15:ServeRest/src/routes/produtos-route.js
router.post('/', authentication.checkAdm, validateSchema(model.schemaPost), controller.post)
router.delete('/:id', authentication.checkAdm, validateSchema(model.schemaDelete), controller.delete)
router.put('/:id', authentication.checkAdm, validateSchema(model.schemaPut), controller.put)
```

#### `GET /produtos` - List

**Response `200`**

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

#### `POST /produtos` - Create (admin)

**Request**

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

**Response `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "BeeJh5lz3k6kSIzA"
}
```

**Response `403`** (non-admin token)

```json
{
    "message": "Rota exclusiva para administradores"
}
```

#### `GET /produtos/:id` - Get one

**Response `400`**

```json
{
    "message": "Produto não encontrado"
}
```

#### `DELETE /produtos/:id`

**Response `400`** (product in cart)

```json
{
    "message": "Não é permitido excluir produto que faz parte de carrinho",
    "idCarrinhos": ["qbMqntef4iTOwWfg"]
}
```

### API flow: Admin manages catalog

1. Register admin user (`administrador: "true"`) or use seed admin.
2. `POST /login` - get Bearer token.
3. `POST /produtos` to add items.
4. `GET /produtos` (public) to browse.
5. `PUT /produtos/:id` or `DELETE /produtos/:id` as needed.

---

## Ordering context (Carrinhos)

### Aggregate: Cart

| Field | Type | Notes |
|---|---|---|
| `_id` | string | Cart ID |
| `idUsuario` | string | Owner (from token) |
| `produtos` | array | `{ idProduto, quantidade, precoUnitario }` |
| `precoTotal` | integer | Sum of line totals |
| `quantidadeTotal` | integer | Sum of quantities |

**Invariants**

- One cart per user.
- No duplicate `idProduto` in the same cart.
- Stock must be sufficient at cart creation.
- Creating a cart **reserves** stock (decrements product `quantidade`).
- **Cancel** (`DELETE /cancelar-compra`): deletes cart and **restores** stock.
- **Complete** (`DELETE /concluir-compra`): deletes cart; stock stays deducted (purchase finalized).

Cart creation logic:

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

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/carrinhos` | No | List/filter carts |
| `GET` | `/carrinhos/:id` | No | Get one cart |
| `POST` | `/carrinhos` | Yes | Create cart (reserves stock) |
| `DELETE` | `/carrinhos/concluir-compra` | Yes | Complete purchase |
| `DELETE` | `/carrinhos/cancelar-compra` | Yes | Cancel cart (restore stock) |

> Route order matters: `concluir-compra` and `cancelar-compra` are registered before `/:id` to avoid param collision.

#### `POST /carrinhos` - Create cart

**Request**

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

**Response `201`**

```json
{
    "message": "Cadastro realizado com sucesso",
    "_id": "qbMqntef4iTOwWfg"
}
```

**Response `400`** - duplicate product in payload

```json
{
    "message": "Não é permitido possuir produto duplicado",
    "idProdutosDuplicados": ["BeeJh5lz3k6kSIzA"]
}
```

**Response `400`** - insufficient stock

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

#### `GET /carrinhos/:id` - Get cart

**Response `200`**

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

#### `DELETE /carrinhos/concluir-compra` - Complete purchase

**Request**

```http
DELETE /carrinhos/concluir-compra HTTP/1.1
Authorization: Bearer <token>
```

**Response `200`** (cart found)

```json
{
    "message": "Registro excluído com sucesso"
}
```

**Response `200`** (no cart)

```json
{
    "message": "Não foi encontrado carrinho para esse usuário"
}
```

Stock is **not** restored - the purchase is considered final.

#### `DELETE /carrinhos/cancelar-compra` - Cancel cart

**Response `200`** (cart found)

```json
{
    "message": "Registro excluído com sucesso. Estoque dos produtos reabastecido"
}
```

Stock quantities are restored to pre-cart levels.

### API flow: Browse carts (reporting)

1. `GET /carrinhos` with optional filters: `_id`, `precoTotal`, `quantidadeTotal`, `idUsuario`.
2. `GET /carrinhos/:id` for a specific cart snapshot.

No authentication required for read operations.

---

## Complete endpoint reference

### Business API (16 operations)

| # | Method | Path | Auth | Status codes |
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

### Platform API

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Swagger UI |
| `GET` | `/swagger.json` | OpenAPI JSON |
| `GET` | `/version` | Version payload |
| `GET` | `/swagger-sw.js` | Docs service worker |
| `GET` | `/status` | Local performance monitor |

---

## Common error responses

| HTTP | Message | When |
|---|---|---|
| 400 | Validation errors (per-field, Portuguese) | Schema mismatch |
| 401 | `Token de acesso ausente, inválido, expirado ou usuário do token não existe mais` | Missing/invalid Bearer |
| 403 | `Rota exclusiva para administradores` | Non-admin on product mutations |
| 405 | Method not allowed message | Unsupported verb/path combo |
| 408 | `Timeout da requisição atingido` | Request timeout |
| 413 | `Payload too large` | Body too large |

Domain messages live in `src/utils/constants.js` (e.g. `EMAIL_ALREADY_USED`, `INSUFFICIENT_STOCK`, `LIMIT_JUST_ONE_CART`).

---

## Quick start (API only)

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

## Source layout (ServeRest)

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

For interactive exploration, use Swagger UI at `/` or the OpenAPI file at `/swagger.json`.
