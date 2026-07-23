# Plano de Teste Negativo - API: Carrinhos - Consultar Carrinho por ID

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

- Identificador inexistente: idInexistente123456

## Passos

1. Enviar requisição GET para `/carrinhos/{id}` usando um identificador que não existe no sistema
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Carrinho não encontrado
