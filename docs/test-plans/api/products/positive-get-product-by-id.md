# Plano de Teste Positivo - API: Produtos - Consultar Produto por ID

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Conjunto de dados

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Produto cadastrado previamente**

- Nome: Produto Consulta Teste
- Preço: 299
- Descrição: Descrição para consulta por ID
- Quantidade: 8

## Passos

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto
  - Guardar o identificador retornado na resposta
3. Enviar requisição GET para `/produtos/{id}` usando o identificador obtido
  - A resposta deve ter status 200
  - Os dados retornados devem corresponder ao produto cadastrado: nome, preço, descrição, quantidade e identificador
