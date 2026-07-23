# Plano de Teste Positivo - API: Produtos - Excluir Produto

## Pré-requisitos

- API ServeRest disponível
- Token de administrador obtido via login
- O produto a ser excluído não está associado a nenhum carrinho

## Conjunto de dados

**Credenciais do administrador**

- E-mail: fulano@qa.com
- Senha: teste

**Produto alvo da exclusão**

- Nome: Produto Teste Exclusão
- Preço: 280
- Descrição: Descrição do produto para exclusão
- Quantidade: 5

## Passos

1. Enviar requisição POST para `/login` com credenciais de administrador
  - Guardar o token de autorização
2. Enviar requisição POST para `/produtos` com token e dados do produto alvo
  - Guardar o identificador retornado na resposta
3. Enviar requisição DELETE para `/produtos/{id}` com token de administrador
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Registro excluído com sucesso
4. Enviar requisição GET para `/produtos/{id}` usando o mesmo identificador
  - A resposta deve ter status 400
  - Deve ser retornada a mensagem: Produto não encontrado
