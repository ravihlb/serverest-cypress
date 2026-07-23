# Plano de Teste Negativo - Usuários: Excluir Próprio Usuário

## Pré-requisitos

- Um usuário administrador foi cadastrado previamente via API
- Esse usuário administrador está logado na aplicação

## Conjunto de dados

**Usuário administrador (criado via API antes do teste)**

- Nome: Admin Próprio Teste
- E-mail: admin.proprio@qa.com
- Senha: teste
- Administrador: sim

## Passos

1. Cadastrar o usuário administrador via API (`POST /usuarios`)
2. Fazer login na aplicação com as credenciais desse usuário
  - O usuário deve ser redirecionado para a página inicial do administrador
3. Acessar a página listarusuarios
  - O usuário logado deve aparecer na lista
4. Clicar no botão **Excluir** da linha do próprio usuário logado
  - Não há diálogo de confirmação neste fluxo
  - A exclusão não deve ser concluída com sucesso
  - A URL deve permanecer em `/admin/listarusuarios` (sem reload de exclusão bem-sucedida)
  - O usuário administrador logado deve continuar aparecendo na lista de usuários
  - A API (`GET /usuarios/{id}`) deve confirmar que o usuário ainda existe

## Observação (frontend)

O código em `showUsers.js` define a mensagem de erro **Não é possível excluir o próprio usuário!**, mas o componente `ErrorAlert` não a exibe na UI em `front.serverest.dev` (bug de renderização). O teste E2E valida o bloqueio pelo comportamento observável acima, não pela mensagem de alerta.
