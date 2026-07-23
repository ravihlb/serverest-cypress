# Plano de Teste Positivo - API: Usuários - Consultar Usuário por ID

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

**Usuário cadastrado previamente**

- Nome: Usuário Consulta Teste
- E-mail: consulta.teste@qa.com
- Senha: teste
- Administrador: false

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
  - Guardar o identificador retornado na resposta
2. Enviar requisição GET para `/usuarios/{id}` usando o identificador obtido
  - A resposta deve ter status 200
  - Os dados retornados devem corresponder ao usuário cadastrado: nome, e-mail, senha, administrador e identificador
