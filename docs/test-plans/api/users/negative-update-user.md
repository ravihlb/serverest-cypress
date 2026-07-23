# Plano de Teste Negativo - API: Usuários - Atualizar Usuário

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados base

**Usuário cadastrado previamente para atualização**

- Nome: Usuário Update Negativo
- E-mail: update.negativo@qa.com
- Senha: teste
- Administrador: false

## Cenários

### E-mail duplicado

**Conjunto de dados**

- Nome: Usuário Update Negativo
- E-mail: fulano@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
  - Guardar o identificador retornado na resposta
2. Enviar requisição PUT para `/usuarios/{id}` alterando o e-mail para um já existente no sistema
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Este email já está sendo usado
  - A atualização não deve ser concluída com sucesso

### Nome ausente

**Conjunto de dados**

- Nome: (ausente)
- E-mail: update.negativo@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
  - Guardar o identificador retornado na resposta
2. Enviar requisição PUT para `/usuarios/{id}` sem o campo nome
  - A resposta deve ter status 400
  - A atualização não deve ser concluída com sucesso

### Identificador inexistente (upsert negativo por validação)

**Conjunto de dados**

- Identificador inexistente: idInexistente123456
- Nome: Usuário Novo
- E-mail: email.invalido
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição PUT para `/usuarios/{id}` com identificador inexistente e corpo inválido (e-mail malformado)
  - A resposta deve ter status 400
  - A operação não deve concluir com sucesso
