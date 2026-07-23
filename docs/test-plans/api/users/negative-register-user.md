# Plano de Teste Negativo - API: Usuários - Cadastrar Usuário

## Pré-requisitos

- API ServeRest disponível

## Conjunto de dados base

**Dados completos do usuário (referência para os cenários)**

- Nome: Usuário Teste Negativo
- E-mail: negativo.teste@qa.com
- Senha: teste
- Administrador: false

## Cenários

### E-mail duplicado

**Conjunto de dados**

- Nome: Outro Usuário
- E-mail: fulano@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` com e-mail já existente no sistema
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Este email já está sendo usado
  - O cadastro não deve ser concluído com sucesso

### Nome ausente

**Conjunto de dados**

- Nome: (ausente)
- E-mail: negativo.teste@qa.com
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` sem o campo nome
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### E-mail ausente

**Conjunto de dados**

- Nome: Usuário Teste Negativo
- E-mail: (ausente)
- Senha: teste
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` sem o campo e-mail
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Senha ausente

**Conjunto de dados**

- Nome: Usuário Teste Negativo
- E-mail: negativo.teste@qa.com
- Senha: (ausente)
- Administrador: false

**Passos**

1. Enviar requisição POST para `/usuarios` sem o campo senha
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso

### Flag de administrador ausente

**Conjunto de dados**

- Nome: Usuário Teste Negativo
- E-mail: negativo.teste@qa.com
- Senha: teste
- Administrador: (ausente)

**Passos**

1. Enviar requisição POST para `/usuarios` sem o campo administrador
  - A resposta deve ter status 400
  - O cadastro não deve ser concluído com sucesso
