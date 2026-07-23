# Plano de Teste Positivo - Produtos: Listar Produto

## Pré-requisitos

- Um produto foi cadastrado previamente via API (setup inicial)
- Usuário administrador está logado na aplicação

## Conjunto de dados

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Dados do produto (cadastrado via API no setup inicial)**

- Nome: Produto Teste Listagem
- Preço: 350
- Descrição: Descrição do produto para listagem
- Quantidade: 15

## Passos

1. Cadastrar o produto via API (setup inicial)
2. Acessar a página listaprodutos
  - A página de lista de produtos deve ser exibida
  - O produto cadastrado deve aparecer na lista
  - As informações exibidas devem corresponder aos dados do produto: nome, preço, descrição e quantidade
