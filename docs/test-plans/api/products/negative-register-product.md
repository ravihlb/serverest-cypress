# Plano de Teste Negativo - API: Produtos - Cadastrar Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Conjunto de dados base

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Dados completos do produto (referência para os cenários)**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

## Cenários

### Nome ausente

**Conjunto de dados**

- Nome: (ausente)
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e corpo sem o campo nome
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Preço ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: (ausente)
- Descrição: Descrição do produto teste
- Quantidade: 10

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e corpo sem o campo preço
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Descrição ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: (ausente)
- Quantidade: 10

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e corpo sem o campo descrição
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Quantidade ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: (ausente)

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e corpo sem o campo quantidade
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Token de usuário não administrador

**Conjunto de dados**

**Usuário comum**

- Nome: Usuário Comum Produto
- E-mail: comum.produto@qa.com
- Senha: teste
- Administrador: false

**Produto**

- Nome: Produto Sem Permissão
- Preço: 100
- Descrição: Teste de permissão
- Quantidade: 5

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário comum
2. Enviar requisição POST para `/login` com credenciais do usuário comum
  - Guardar o token de autorização
3. Enviar requisição POST para `/produtos` com token do usuário comum e dados do produto
  - A resposta deve ter status 403
  - Deve ser retornada a mensagem: Rota exclusiva para administradores
  - O cadastro não deve ser concluído com sucesso

### Token ausente

**Conjunto de dados**

- Nome: Produto Sem Token
- Preço: 100
- Descrição: Teste sem autenticação
- Quantidade: 5

**Passos**

1. Enviar requisição POST para `/produtos` sem header de autorização
  - A resposta deve ter status 401
  - O cadastro não deve ser concluído com sucesso
