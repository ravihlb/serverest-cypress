# Plano de Teste Positivo - API: Usuários - Atualizar Usuário

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados

**Usuário cadastrado previamente**

- Nome: Usuário Atualização Teste
- E-mail: atualizar.teste@qa.com
- Senha: teste
- Administrador: false

**Dados atualizados**

- Nome: Usuário Atualizado
- E-mail: atualizar.teste@qa.com
- Senha: nova_senha
- Administrador: true

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
  - Guardar o identificador retornado na resposta
2. Enviar requisição PUT para `/usuarios/{id}` com os dados atualizados
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Registro alterado com sucesso
3. Enviar requisição GET para `/usuarios/{id}` usando o mesmo identificador
  - A resposta deve ter status 200
  - Os dados retornados devem refletir as alterações: nome, senha e flag de administrador
