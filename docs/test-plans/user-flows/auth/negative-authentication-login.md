# Plano de Teste Negativo - Autenticação: Login

## Pré-requisitos

- Usuário está na página de login

## Cenários

### Senha inválida

**Conjunto de dados**

- E-mail: fulano@qa.com
- Senha: senha_incorreta

**Passos**

1. Preencher o campo de e-mail e o campo de senha
2. Clicar no botão Entrar
  - O usuário deve permanecer na página de login
  - Deve ser exibida a mensagem de erro: Email e/ou senha inválidos

### E-mail inválido

**Conjunto de dados**

- E-mail: naoexiste@qa.com
- Senha: teste

**Passos**

1. Preencher o campo de e-mail e o campo de senha
2. Clicar no botão Entrar
  - O usuário deve permanecer na página de login
  - Deve ser exibida a mensagem de erro: Email e/ou senha inválidos

### E-mail vazio

**Conjunto de dados**

- E-mail: (vazio)
- Senha: teste

**Passos**

1. Deixar o campo de e-mail vazio e preencher o campo de senha
2. Clicar no botão Entrar
  - O usuário deve permanecer na página de login
  - O login não deve ser concluído com sucesso (sem redirecionamento para a página inicial do administrador)

### Senha vazia

**Conjunto de dados**

- E-mail: fulano@qa.com
- Senha: (vazio)

**Passos**

1. Preencher o campo de e-mail e deixar o campo de senha vazio
2. Clicar no botão Entrar
  - O usuário deve permanecer na página de login
  - O login não deve ser concluído com sucesso (sem redirecionamento para a página inicial do administrador)

### E-mail e senha vazios

**Conjunto de dados**

- E-mail: (vazio)
- Senha: (vazio)

**Passos**

1. Deixar ambos os campos vazios
2. Clicar no botão Entrar
  - O usuário deve permanecer na página de login
  - O login não deve ser concluído com sucesso (sem redirecionamento para a página inicial do administrador)
