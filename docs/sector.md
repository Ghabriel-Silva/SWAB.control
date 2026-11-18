# Sector — rotas de setores

Base local: `http://localhost:8080/sector` (a porta pode ser alterada por `PORT`).

Todas as rotas exigem autenticação:

```http
Authorization: Bearer SEU_TOKEN
```

Ao enviar um body, use JSON e `Content-Type: application/json`.
A empresa é obtida pelo token; não envie `companyId`.

## Rotas disponíveis

| Método | Rota | Permissões | O que enviar |
| --- | --- | --- | --- |
| GET | `/sector` | ADMIN, OWNER, LAB | Query opcional: `page` e `limit` |
| POST | `/sector` | ADMIN, OWNER | Body com `name` |
| PATCH | `/sector/:id` | ADMIN, OWNER | UUID na URL e body com `name` |
| PATCH | `/sector/:id/cancel` | ADMIN, OWNER | UUID na URL, sem body |

## Listar setores

```http
GET /sector?page=1&limit=10
```

Sem body. Retorna apenas setores ativos da empresa autenticada, ordenados por data de criação crescente.

| Query | Obrigatório | Padrão | Valores aceitos |
| --- | --- | --- | --- |
| `page` | Não | `1` | Inteiro maior ou igual a 1 |
| `limit` | Não | `10` | Inteiro entre 1 e 100 |

Não há filtro por nome ou por `isActive` nesta rota.

Resposta **200** (exemplo):

```json
{
  "success": true,
  "message": "Setores encontrados com sucesso.",
  "data": [
    {
      "id": "650cd21e-458d-4aa5-9cb2-92dd87b7931a",
      "name": "PRODUÇÃO",
      "isActive": true,
      "createdAt": "2026-11-17T12:00:00.000Z",
      "updatedAt": "2026-11-17T12:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

Sem resultados, retorna `data: []`, `total: 0` e `totalPages: 0`.

## Criar setor

```http
POST /sector
```

Body:

```json
{
  "name": "Produção"
}
```

`name` deve ser uma string obrigatória, não vazia, com até 100 caracteres após remover espaços das extremidades. O nome é salvo em maiúsculas e não pode repetir na mesma empresa, inclusive se o setor existente estiver cancelado.

Resposta **201** (exemplo):

```json
{
  "success": true,
  "message": "Setor criado com sucesso.",
  "data": {
    "id": "650cd21e-458d-4aa5-9cb2-92dd87b7931a",
    "name": "PRODUÇÃO",
    "company": { "id": "81b73ce9-e891-4b8c-a067-c7bb839b3755" },
    "isActive": true,
    "createdAt": "2026-11-17T12:00:00.000Z",
    "updatedAt": "2026-11-17T12:00:00.000Z"
  },
  "meta": null
}
```

## Atualizar setor

```http
PATCH /sector/650cd21e-458d-4aa5-9cb2-92dd87b7931a
```

O parâmetro `:id` deve ser um UUID válido de um setor da empresa autenticada.

Body:

```json
{
  "name": "Expedição"
}
```

`name` é obrigatório e segue as mesmas regras da criação, incluindo a conversão para maiúsculas. Manter o nome atual é permitido; usar o nome de outro setor da mesma empresa retorna **409**. Esta rota altera apenas o nome, inclusive de um setor cancelado.

Resposta **200**:

```json
{
  "success": true,
  "message": "Setor atualizado com sucesso.",
  "data": true,
  "meta": null
}
```

## Cancelar setor

```http
PATCH /sector/650cd21e-458d-4aa5-9cb2-92dd87b7931a/cancel
```

O parâmetro `:id` deve ser um UUID válido de um setor da empresa autenticada. Sem body.

Define `isActive: false`, preservando o registro e seus vínculos. Repetir o cancelamento retorna sucesso. O setor deixa de aparecer na listagem.

Resposta **200**:

```json
{
  "success": true,
  "message": "Setor cancelado com sucesso.",
  "data": true,
  "meta": null
}
```

## Erros

| Status | Quando ocorre |
| --- | --- |
| 400 | Nome ausente, vazio ou acima de 100 caracteres; UUID inválido; paginação inválida |
| 401 | Token ausente ou inválido |
| 403 | Perfil sem permissão para a operação |
| 404 | Setor não encontrado na empresa autenticada ao atualizar ou cancelar |
| 409 | Já existe um cadastro com esse nome na mesma empresa |
| 500 | Falha interna inesperada |

Exemplo de resposta **404**:

```json
{
  "success": false,
  "message": "Setor não encontrado."
}
```

Exemplo de resposta **409**:

```json
{
  "success": false,
  "message": "Já existe um cadastro com esse nome."
}
```
