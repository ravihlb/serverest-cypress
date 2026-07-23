# Plano de Teste Negativo - API: Produtos - Consultar Produto por ID

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

- Identificador inexistente: idInexistente123456

## Passos

1. Enviar requisição GET para `/produtos/{id}` usando um identificador que não existe no sistema
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Produto não encontrado
