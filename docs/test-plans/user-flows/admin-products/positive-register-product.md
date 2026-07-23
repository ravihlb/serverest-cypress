# Plano de Teste Positivo - Produtos: Cadastrar Produto

## Pré-requisitos

- Usuário administrador está logado na aplicação
- Usuário está na página inicial do administrador

## Conjunto de dados

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Dados do novo produto**

- Nome: Produto Teste Positivo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

## Passos

1. Acessar a página de cadastro de produtos a partir da navegação do administrador
2. Preencher o campo de nome, preço, descrição e quantidade
3. Não preencher o campo de imagem
4. Clicar no botão Cadastrar
  - Deve ser exibida a mensagem de sucesso: Cadastro realizado com sucesso
5. Acessar a página listaprodutos
  - O novo produto deve aparecer na lista de produtos
