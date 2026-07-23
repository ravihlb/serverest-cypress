# Plano de Teste Negativo - API: Carrinhos - Criar Carrinho

## Pré-requisitos

- API ServeRest disponível

## Cenários

### Produto duplicado no carrinho

**Conjunto de dados**

**Usuário**

- Nome: Usuário Duplicado
- E-mail: duplicado.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto**

- Identificador: BeeJh5lz3k6kSIzA
- Itens no carrinho: dois registros com o mesmo identificador de produto

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token e o mesmo produto repetido no corpo
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Não é permitido possuir produto duplicado
  - Deve ser retornado o identificador do produto duplicado
  - O carrinho não deve ser criado

### Estoque insuficiente

**Conjunto de dados**

**Usuário**

- Nome: Usuário Estoque
- E-mail: estoque.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto (seed)**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade solicitada: 99999

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token e quantidade acima do estoque disponível
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Produto não possui quantidade suficiente
  - O carrinho não deve ser criado

### Usuário já possui carrinho

**Conjunto de dados**

**Usuário**

- Nome: Usuário Um Carrinho
- E-mail: um.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade: 1

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token e produto no corpo
  - A resposta deve ter status 201 (primeiro carrinho)
4. Enviar requisição POST para `/carrinhos` novamente com o mesmo token e produto no corpo
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Não é permitido cadastrar mais de um carrinho
  - Um segundo carrinho não deve ser criado

### Token ausente

**Conjunto de dados**

**Produto**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade: 1

**Passos**

1. Enviar requisição POST para `/carrinhos` sem header de autorização
  - A resposta deve ter status 401
  - O carrinho não deve ser criado

### Lista de produtos ausente

**Conjunto de dados**

**Usuário**

- Nome: Usuário Sem Produtos
- E-mail: sem.produtos@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token e corpo sem lista de produtos
  - A resposta deve ter status 400
  - O carrinho não deve ser criado
