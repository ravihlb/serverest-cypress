# Plano de Teste Positivo - API: Carrinhos - Listar Carrinhos

## Pré-requisitos

- API ServeRest disponível
- Existe ao menos um carrinho cadastrado no sistema

## Conjunto de dados

**Usuário**

- Nome: Usuário Lista Carrinho
- E-mail: lista.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade no carrinho: 1

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização e o identificador do usuário
3. Enviar requisição POST para `/carrinhos` com token e produto no corpo
  - Guardar o identificador do carrinho criado
4. Enviar requisição GET para `/carrinhos`
  - A resposta deve ter status 200
  - Deve ser retornada a quantidade de carrinhos e a lista de carrinhos
  - A lista deve conter o carrinho criado
5. Enviar requisição GET para `/carrinhos` filtrando pelo identificador do usuário
  - A resposta deve ter status 200
  - O carrinho retornado deve pertencer ao usuário de teste
