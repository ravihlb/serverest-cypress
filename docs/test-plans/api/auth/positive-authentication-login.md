# Plano de Teste Positivo - API: Autenticação (Login)

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

- E-mail: fulano@qa.com
- Senha: teste

## Passos

1. Enviar requisição POST para `/login` com e-mail e senha no corpo da requisição
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Login realizado com sucesso
  - Deve ser retornado um token de autorização no formato Bearer
