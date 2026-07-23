# Plano de Teste Positivo - API: Produtos - Listar Produtos

## Pré-requisitos

- API ServeRest disponível
- Existe ao menos um produto cadastrado no sistema

## Conjunto de dados

**Produto de referência (seed ou previamente cadastrado)**

- Nome: Produto Teste Listagem
- Preço: 350
- Descrição: Descrição do produto para listagem
- Quantidade: 15

## Passos

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto de referência
  - Guardar o identificador do produto criado
3. Enviar requisição GET para `/produtos`
  - A resposta deve ter status 200
  - Deve ser retornada a quantidade de produtos e a lista de produtos
  - A lista deve conter o produto cadastrado
4. Enviar requisição GET para `/produtos` filtrando pelo nome do produto cadastrado
  - A resposta deve ter status 200
  - O produto retornado deve corresponder aos dados cadastrados
