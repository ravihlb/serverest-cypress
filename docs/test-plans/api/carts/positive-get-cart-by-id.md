# Plano de Teste Positivo - API: Carrinhos - Consultar Carrinho por ID

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

**Usuário**

- Nome: Usuário Consulta Carrinho
- E-mail: consulta.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto (seed)**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade no carrinho: 2
- Preço unitário esperado: 470

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização e o identificador do usuário
3. Enviar requisição POST para `/carrinhos` com token e produto no corpo
  - Guardar o identificador do carrinho criado
4. Enviar requisição GET para `/carrinhos/{id}` usando o identificador obtido
  - A resposta deve ter status 200
  - O carrinho deve conter: lista de produtos com quantidade e preço unitário, preço total (940), quantidade total (2) e identificador do usuário
