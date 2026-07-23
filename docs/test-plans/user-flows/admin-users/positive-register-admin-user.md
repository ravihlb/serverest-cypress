# Plano de Teste Positivo - Usuários: Cadastrar Usuário Administrador

## Pré-requisitos

- Usuário administrador está logado na aplicação
- Usuário está na página inicial do administrador

## Conjunto de dados

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Dados do novo usuário**

- Nome: Usuário Admin Teste
- E-mail: admin.teste@qa.com
- Senha: teste
- Administrador: sim

## Passos

1. Acessar a página de cadastro de usuários a partir da navegação do administrador
2. Preencher o campo de nome, e-mail e senha
3. Marcar o usuário como administrador
4. Clicar no botão Cadastrar
  - Deve ser exibida a mensagem de sucesso: Cadastro realizado com sucesso
5. Acessar a página listausuarios
  - O novo usuário deve aparecer na lista de usuários
