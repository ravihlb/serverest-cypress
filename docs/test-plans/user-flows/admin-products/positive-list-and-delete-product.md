# Plano de Teste Positivo - Produtos: Listar e Excluir Produto

## Pré-requisitos

- Um produto foi cadastrado previamente via API (setup inicial)
- Usuário administrador está logado na aplicação
- O produto a ser excluído não está associado a nenhum carrinho

## Conjunto de dados

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Dados do produto (cadastrado via API no setup inicial)**

- Nome: Produto Teste Exclusão
- Preço: 280
- Descrição: Descrição do produto para exclusão
- Quantidade: 5

## Passos

1. Cadastrar o produto via API (setup inicial)
2. Acessar a página listaprodutos
  - O produto cadastrado deve aparecer na lista
3. Clicar no botão de excluir do produto cadastrado
4. Confirmar a exclusão, se solicitado
  - Deve ser exibida a mensagem de sucesso: Registro excluído com sucesso
  - O produto não deve mais aparecer na lista de produtos
