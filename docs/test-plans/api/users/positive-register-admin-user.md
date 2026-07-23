# Plano de Teste Positivo - API: Usuários - Cadastrar Usuário Administrador

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

- Nome: Usuário Admin Teste
- E-mail: admin.teste@qa.com
- Senha: teste
- Administrador: true

## Passos

1. Enviar requisição POST para `/usuarios` com nome, e-mail, senha e flag de administrador no corpo da requisição
  - A resposta deve ter status 201
  - Deve ser retornada a mensagem: Cadastro realizado com sucesso
  - Deve ser retornado o identificador do usuário criado
2. Enviar requisição GET para `/usuarios` filtrando pelo e-mail cadastrado
  - A resposta deve ter status 200
  - O usuário cadastrado deve aparecer na lista
  - O campo administrador deve ser `"true"`
