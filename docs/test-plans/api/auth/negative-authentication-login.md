# Plano de Teste Negativo - API: Autenticação (Login)

## Pré-requisitos

- API ServeRest disponível

## Cenários

### Senha inválida

**Conjunto de dados**

- E-mail: fulano@qa.com
- Senha: senha_incorreta

**Passos**

1. Enviar requisição POST para `/login` com e-mail e senha no corpo da requisição
  - A resposta deve ter status 401
  - Deve ser retornada a mensagem: Email e/ou senha inválidos
  - Não deve ser retornado token de autorização

### E-mail inválido

**Conjunto de dados**

- E-mail: naoexiste@qa.com
- Senha: teste

**Passos**

1. Enviar requisição POST para `/login` com e-mail e senha no corpo da requisição
  - A resposta deve ter status 401
  - Deve ser retornada a mensagem: Email e/ou senha inválidos
  - Não deve ser retornado token de autorização

### E-mail ausente

**Conjunto de dados**

- E-mail: (ausente)
- Senha: teste

**Passos**

1. Enviar requisição POST para `/login` com apenas a senha no corpo da requisição
  - A resposta deve ter status 400
  - O login não deve ser concluído com sucesso (sem token de autorização)

### Senha ausente

**Conjunto de dados**

- E-mail: fulano@qa.com
- Senha: (ausente)

**Passos**

1. Enviar requisição POST para `/login` com apenas o e-mail no corpo da requisição
  - A resposta deve ter status 400
  - O login não deve ser concluído com sucesso (sem token de autorização)

### E-mail e senha ausentes

**Conjunto de dados**

- E-mail: (ausente)
- Senha: (ausente)

**Passos**

1. Enviar requisição POST para `/login` com corpo vazio ou sem e-mail e senha
  - A resposta deve ter status 400
  - O login não deve ser concluído com sucesso (sem token de autorização)
