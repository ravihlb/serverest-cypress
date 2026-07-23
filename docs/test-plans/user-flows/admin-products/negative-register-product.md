# Plano de Teste Negativo - Produtos: Cadastrar Produto

## Pré-requisitos

- Usuário administrador está logado na aplicação
- Usuário está na página de cadastro de produtos

## Conjunto de dados base

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Dados completos do produto (referência para os cenários)**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

## Cenários

### Nome ausente

**Conjunto de dados**

- Nome: (vazio)
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

**Passos**

1. Deixar o campo de nome vazio e preencher os demais campos obrigatórios
2. Clicar no botão Cadastrar
  - O usuário deve permanecer na página de cadastro de produtos
  - O cadastro não deve ser concluído com sucesso (sem mensagem Cadastro realizado com sucesso)

### Preço ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: (vazio)
- Descrição: Descrição do produto teste
- Quantidade: 10

**Passos**

1. Preencher o campo de nome, descrição e quantidade e deixar o campo de preço vazio
2. Clicar no botão Cadastrar
  - O usuário deve permanecer na página de cadastro de produtos
  - O cadastro não deve ser concluído com sucesso (sem mensagem Cadastro realizado com sucesso)

### Descrição ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: (vazio)
- Quantidade: 10

**Passos**

1. Preencher o campo de nome, preço e quantidade e deixar o campo de descrição vazio
2. Clicar no botão Cadastrar
  - O usuário deve permanecer na página de cadastro de produtos
  - O cadastro não deve ser concluído com sucesso (sem mensagem Cadastro realizado com sucesso)

### Quantidade ausente

**Conjunto de dados**

- Nome: Produto Teste Negativo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: (vazio)

**Passos**

1. Preencher o campo de nome, preço e descrição e deixar o campo de quantidade vazio
2. Clicar no botão Cadastrar
  - O usuário deve permanecer na página de cadastro de produtos
  - O cadastro não deve ser concluído com sucesso (sem mensagem Cadastro realizado com sucesso)
