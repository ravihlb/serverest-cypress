# Plano de Teste Positivo - API: Carrinhos - Criar Carrinho

## Pré-requisitos

- API ServeRest disponível
- Existe produto com estoque suficiente no sistema

## Conjunto de dados

**Usuário**

- Nome: Usuário Carrinho Teste
- E-mail: carrinho.teste@qa.com
- Senha: teste
- Administrador: false

**Produto (seed ou cadastrado previamente)**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade no carrinho: 2

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
2. Enviar requisição POST para `/login` com credenciais do usuário cadastrado
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token e lista de produtos no corpo
  - A resposta deve ter status 201
  - Deve ser retornada a mensagem: Cadastro realizado com sucesso
  - Deve ser retornado o identificador do carrinho criado
4. Enviar requisição GET para `/carrinhos/{id}` usando o identificador obtido
  - A resposta deve ter status 200
  - O carrinho deve conter o produto, quantidade, preço unitário, preço total e identificador do usuário
