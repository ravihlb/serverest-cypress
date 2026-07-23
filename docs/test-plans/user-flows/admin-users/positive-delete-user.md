# Plano de Teste Positivo - Usuários: Excluir Usuário

## Pré-requisitos

- Usuário administrador está logado na aplicação
- Existe um usuário cadastrado para exclusão (sem carrinho associado)

## Conjunto de dados

**Credenciais do administrador logado**

- E-mail: fulano@qa.com
- Senha: teste

**Usuário alvo da exclusão**

- Nome: Usuário Para Excluir
- E-mail: excluir.teste@qa.com
- Senha: teste
- Administrador: não

## Passos

1. Cadastrar o usuário alvo via API ou pela interface de cadastro de usuários
2. Acessar a página listausuarios
  - O usuário alvo deve aparecer na lista
3. Clicar no botão de excluir do usuário alvo
4. Confirmar a exclusão, se solicitado
  - Deve ser exibida a mensagem de sucesso: Registro excluído com sucesso
  - O usuário alvo não deve mais aparecer na lista de usuários
