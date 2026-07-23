# Plano de Teste Positivo - API: Usuários - Excluir Usuário

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

**Usuário alvo da exclusão**

- Nome: Usuário Para Excluir
- E-mail: excluir.teste@qa.com
- Senha: teste
- Administrador: false

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário alvo
  - Guardar o identificador retornado na resposta
2. Enviar requisição DELETE para `/usuarios/{id}` usando o identificador obtido
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Registro excluído com sucesso
3. Enviar requisição GET para `/usuarios/{id}` usando o mesmo identificador
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Usuário não encontrado
