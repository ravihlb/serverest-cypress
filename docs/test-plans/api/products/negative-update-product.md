# Plano de Teste Negativo - API: Produtos - Atualizar Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Conjunto de dados base

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Produto cadastrado previamente**

- Nome: Produto Update Negativo
- Preço: 200
- Descrição: Descrição original
- Quantidade: 12

## Cenários

### Nome ausente

**Conjunto de dados atualizados**

- Nome: (ausente)
- Preço: 200
- Descrição: Descrição original
- Quantidade: 12

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto original
  - Guardar o identificador retornado
3. Enviar requisição PUT para `/produtos/{id}` com token e corpo sem o campo nome
  - A resposta deve ter status 400
  - A atualização não deve ser concluída com sucesso

### Token de usuário não administrador

**Conjunto de dados atualizados**

- Nome: Produto Alterado Sem Permissão
- Preço: 250
- Descrição: Tentativa sem admin
- Quantidade: 12

**Usuário comum**

- Nome: Usuário Comum Update
- E-mail: comum.update@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de administrador
2. Enviar requisição POST para `/produtos` com token de administrador e dados do produto original
  - Guardar o identificador retornado
3. Enviar requisição POST para `/usuarios` para cadastrar o usuário comum
4. Enviar requisição POST para `/login` com credenciais do usuário comum
  - Guardar o token do usuário comum
5. Enviar requisição PUT para `/produtos/{id}` com token do usuário comum e dados atualizados
  - A resposta deve ter status 403
  - Deve ser retornada a mensagem: Rota exclusiva para administradores

### Token ausente

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto original
  - Guardar o identificador retornado
3. Enviar requisição PUT para `/produtos/{id}` sem header de autorização
  - A resposta deve ter status 401
  - A atualização não deve ser concluída com sucesso
