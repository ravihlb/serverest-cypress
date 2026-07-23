# Plano de Teste Positivo - API: Produtos - Cadastrar Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login

## Conjunto de dados

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Dados do novo produto**

- Nome: Produto Teste Positivo
- Preço: 520
- Descrição: Descrição do produto teste
- Quantidade: 10

## Passos

1. Enviar requisição POST para `/login` com e-mail e senha do administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token de administrador e dados do produto no corpo
  - A resposta deve ter status 201
  - Deve ser retornada a mensagem: Cadastro realizado com sucesso
  - Deve ser retornado o identificador do produto criado
3. Enviar requisição GET para `/produtos` filtrando pelo nome do produto cadastrado
  - A resposta deve ter status 200
  - O produto cadastrado deve aparecer na lista com nome, preço, descrição e quantidade corretos
