# Plano de Teste Positivo - API: Produtos - Atualizar Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Conjunto de dados

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Produto cadastrado previamente**

- Nome: Produto Atualização Teste
- Preço: 150
- Descrição: Descrição original
- Quantidade: 20

**Dados atualizados**

- Nome: Produto Atualizado
- Preço: 175
- Descrição: Descrição atualizada
- Quantidade: 25

## Passos

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto original
  - Guardar o identificador retornado na resposta
3. Enviar requisição PUT para `/produtos/{id}` com token e dados atualizados
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Registro alterado com sucesso
4. Enviar requisição GET para `/produtos/{id}` usando o mesmo identificador
  - A resposta deve ter status 200
  - Os dados retornados devem refletir as alterações
