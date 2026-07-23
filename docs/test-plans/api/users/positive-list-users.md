# Plano de Teste Positivo - API: Usuários - Listar Usuários

## Pré-requisitos

- API ServeRest disponível
- Existe ao menos um usuário cadastrado no sistema

## Conjunto de dados

**Usuário de referência (seed ou previamente cadastrado)**

- Nome: Fulano da Silva
- E-mail: fulano@qa.com
- Senha: teste
- Administrador: true

## Passos

1. Enviar requisição GET para `/usuarios`
  - A resposta deve ter status 200
  - Deve ser retornada a quantidade de usuários e a lista de usuários
  - A lista deve conter ao menos o usuário de referência
2. Enviar requisição GET para `/usuarios` filtrando pelo e-mail do usuário de referência
  - A resposta deve ter status 200
  - A quantidade retornada deve ser 1
  - O usuário retornado deve corresponder ao e-mail filtrado
