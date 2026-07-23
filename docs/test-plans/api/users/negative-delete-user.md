# Plano de Teste Negativo - API: Usuários - Excluir Usuário

## Pré-requisitos

- API ServeRest disponível

## Cenários

### Usuário com carrinho cadastrado

**Conjunto de dados**

**Usuário**

- Nome: Usuário Com Carrinho
- E-mail: carrinho.teste@qa.com
- Senha: teste
- Administrador: false

**Produto (seed ou cadastrado previamente)**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade no carrinho: 1

**Passos**

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário de teste
  - Guardar o identificador do usuário
2. Enviar requisição POST para `/login` com as credenciais do usuário cadastrado
  - Guardar o token de autorização
3. Enviar requisição POST para `/carrinhos` com token do usuário e produto no corpo
  - A resposta deve ter status 201 (carrinho criado)
4. Enviar requisição DELETE para `/usuarios/{id}` usando o identificador do usuário
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Não é permitido excluir usuário com carrinho cadastrado
  - Deve ser retornado o identificador do carrinho associado
5. Enviar requisição GET para `/usuarios/{id}` usando o identificador do usuário
  - A resposta deve ter status 200
  - O usuário ainda deve existir no sistema

### Identificador inexistente

**Conjunto de dados**

- Identificador inexistente: idInexistente123456

**Passos**

1. Enviar requisição DELETE para `/usuarios/{id}` usando um identificador que não existe
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Usuário não encontrado
