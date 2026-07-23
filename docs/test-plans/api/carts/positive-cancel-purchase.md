# Plano de Teste Positivo - API: Carrinhos - Cancelar Compra

## Pré-requisitos

- API ServeRest disponível
- Usuário possui carrinho ativo com produtos

## Conjunto de dados

**Usuário**

- Nome: Usuário Cancelar Compra
- E-mail: cancelar.carrinho@qa.com
- Senha: teste
- Administrador: false

**Produto (seed)**

- Identificador: BeeJh5lz3k6kSIzA
- Quantidade no carrinho: 1

## Passos

1. Enviar requisição POST para `/usuarios` para cadastrar o usuário
2. Enviar requisição POST para `/login` com credenciais do usuário
  - Guardar o token de autorização
3. Enviar requisição GET para `/produtos/{id}` do produto seed
  - Guardar a quantidade em estoque antes do carrinho
4. Enviar requisição POST para `/carrinhos` com token e produto no corpo
  - Guardar o identificador do carrinho criado
5. Enviar requisição DELETE para `/carrinhos/cancelar-compra` com token do usuário
  - A resposta deve ter status 200
  - Deve ser retornada a mensagem: Registro excluído com sucesso. Estoque dos produtos reabastecido
6. Enviar requisição GET para `/carrinhos/{id}` usando o identificador do carrinho
  - A resposta deve ter status 400
  - O carrinho não deve mais existir
7. Enviar requisição GET para `/produtos/{id}` do produto seed
  - A quantidade em estoque deve ser restaurada ao valor anterior ao carrinho
