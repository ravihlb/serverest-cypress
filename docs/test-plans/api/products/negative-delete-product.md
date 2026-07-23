# Plano de Teste Negativo - API: Produtos - Excluir Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Cenários

### Produto associado a carrinho

**Conjunto de dados**

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Usuário comum**

- Nome: Usuário Carrinho Produto
- E-mail: carrinho.produto@qa.com
- Senha: teste
- Administrador: false

**Produto**

- Nome: Produto Com Carrinho
- Preço: 100
- Descrição: Produto para teste de exclusão negativa
- Quantidade: 10

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de administrador
2. Enviar requisição POST para `/produtos` com token de administrador e dados do produto
  - Guardar o identificador do produto
3. Enviar requisição POST para `/usuarios` para cadastrar o usuário comum
4. Enviar requisição POST para `/login` com credenciais do usuário comum
  - Guardar o token do usuário comum
5. Enviar requisição POST para `/carrinhos` com token do usuário comum e produto no corpo
  - A resposta deve ter status 201
6. Enviar requisição DELETE para `/produtos/{id}` com token de administrador
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Não é permitido excluir produto que faz parte de carrinho
  - Deve ser retornado o identificador do carrinho associado
7. Enviar requisição GET para `/produtos/{id}` usando o identificador do produto
  - A resposta deve ter status 200
  - O produto ainda deve existir no sistema

### Token ausente

**Conjunto de dados**

- Identificador de produto existente: BeeJh5lz3k6kSIzA (seed)

**Passos**

1. Enviar requisição DELETE para `/produtos/{id}` sem header de autorização
  - A resposta deve ter status 401
  - A exclusão não deve ser concluída com sucesso

### Identificador inexistente

**Conjunto de dados**

- Identificador inexistente: idInexistente123456

**Passos**

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição DELETE para `/produtos/{id}` com token e identificador inexistente
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Produto não encontrado
