# User — gerenciamento de usuários

O cadastro foi movido de `POST /auth/register` para `POST /user`. A rota antiga foi removida.
O login continua em `POST /auth/login`.

## Criar usuário

`POST /user`

Headers:

```http
Authorization: Bearer SEU_TOKEN
Content-Type: application/json
```

Body de exemplo:

```json
{
  "name": "Maria",
  "email": "maria@example.com",
  "password": "senha123",
  "role": "PRODUCTION",
  "sectorId": "650cd21e-458d-4aa5-9cb2-92dd87b7931a"
}
```

`name`, `email`, `password` e `role` são obrigatórios. O email deve ser válido e único. A senha deve ter no mínimo 6 caracteres e é criptografada antes de salvar.
Para `LAB` e `PRODUCTION`, informe `sectorId` com o UUID de um setor ativo da mesma empresa. Para `ADMIN`, o campo é opcional e passa pela mesma validação quando informado.
A empresa é obtida do token de quem está criando o usuário.

| Perfil autenticado | Perfis que pode criar |
| --- | --- |
| OWNER | ADMIN, LAB, PRODUCTION |
| ADMIN | LAB, PRODUCTION |
| LAB, PRODUCTION | Nenhum |

OWNER não pode ser criado por esta rota.

Resposta **201**:

```json
{
  "success": true,
  "message": "Usuário criado com sucesso",
  "data": {
    "id": "UUID_DO_USUARIO",
    "name": "Maria",
    "email": "maria@example.com"
  },
  "meta": null
}
```

Erros: **400** para dados inválidos (incluindo perfil OWNER), **401** para token ausente ou inválido, **403** para criação sem permissão e **404** para setor ou cargo inexistente, inativo ou de outra empresa e **409** para email já cadastrado.

## Listar usuários

`GET /user` continua disponível para OWNER, ADMIN e LAB, com autenticação. Lista os usuários ativos da empresa, incluindo `sector` e `position` (id e nome), sem retornar a senha.

## Atualizar usuário

`PATCH /user/:id` aceita alterações parciais em `name`, `email`, `password`, `role` e `sectorId`. Envie pelo menos um desses campos. O setor informado deve estar ativo e pertencer à mesma empresa. Uma mudança de perfil para `LAB` ou `PRODUCTION` exige um setor ativo, que pode ser o já associado ao usuário.

```json
{
  "name": "Maria Silva",
  "email": "maria@example.com"
}
```

## Cancelar usuário

`PATCH /user/:id/cancel` desativa o usuário sem apagar o registro. A rota dispensa corpo e repetir o cancelamento retorna sucesso. A conta desativada perde acesso em sessões abertas e em novas tentativas de login.

Nas duas rotas, `OWNER` pode gerenciar `ADMIN`, `LAB` e `PRODUCTION`. `ADMIN` pode gerenciar `LAB` e `PRODUCTION`. O perfil de destino também segue essa regra, e o usuário deve pertencer à mesma empresa. Em caso de sucesso, a resposta HTTP 200 contém `data: true`.
