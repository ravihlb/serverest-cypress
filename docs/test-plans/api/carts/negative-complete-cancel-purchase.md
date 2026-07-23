# Plano de Teste Negativo - API: Carrinhos - Concluir e Cancelar Compra

## Pré-requisitos

- API ServeRest disponível

## Cenários

### Concluir compra sem carrinho

**Conjunto de dados**

**Usuário**

- Nome: Usuário Sem Carrinho Concluir
- E-mail: sem.carrinho.concluir@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição DELETE para `/carrinhos/concluir-compra` com token do usuário
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Não foi encontrado carrinho para esse usuário

### Cancelar compra sem carrinho

**Conjunto de dados**

**Usuário**

- Nome: Usuário Sem Carrinho Cancelar
- E-mail: sem.carrinho.cancelar@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição DELETE para `/carrinhos/cancelar-compra` com token do usuário
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Não foi encontrado carrinho para esse usuário

### Concluir compra sem token

**Passos**

1. Enviar requisição DELETE para `/carrinhos/concluir-compra` sem header de autorização
  - A resposta deve ter status 401
  - A operação não deve ser concluída com sucesso

### Cancelar compra sem token

**Passos**

1. Enviar requisição DELETE para `/carrinhos/cancelar-compra` sem header de autorização
  - A resposta deve ter status 401
  - A operação não deve ser concluída com sucesso
