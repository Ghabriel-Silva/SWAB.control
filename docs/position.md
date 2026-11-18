# Position — cargos dos operadores (OperatorPosition)

Base: `http://localhost:8080/position`.
Todas as rotas precisam do header `Authorization: Bearer SEU_TOKEN`.
Para enviar body, use JSON e `Content-Type: application/json`.
A empresa é identificada pelo token.

## Criar cargo

`POST /position`

Body:

```json
{
  "name": "Supervisor"
}
```

`name` é obrigatório, com até 255 caracteres. Não pode repetir na mesma empresa.

Resposta **201**:

```json
{
  "success": true,
  "message": "Cargo criado com sucesso.",
  "data": {
    "id": "UUID_DO_CARGO",
    "name": "Supervisor",
    "isActive": true,
    "company": { "id": "UUID_DA_EMPRESA" },
    "createdAt": "2026-11-15T12:00:00.000Z",
    "updatedAt": "2026-11-15T12:00:00.000Z"
  },
  "meta": null
}
```

## Listar cargos

`GET /position?page=1&limit=10`

Retorna apenas registros ativos (`isActive: true`).

Sem body. Filtros opcionais:

| Parâmetro | Padrão | Valores |
| --- | --- | --- |
| `page` | `1` | Inteiro a partir de 1 |
| `limit` | `10` | Inteiro de 1 a 100 |

Resposta **200**:

```json
{
  "success": true,
  "message": "Cargos encontrados com sucesso.",
  "data": [
    {
      "id": "UUID_DO_CARGO",
      "name": "Supervisor",
      "isActive": true,
      "createdAt": "2026-11-15T12:00:00.000Z",
      "updatedAt": "2026-11-15T12:00:00.000Z"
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

## Editar cargo

`PATCH /position/:id`

Informe o UUID do cargo em `:id`. Body:

```json
{
  "name": "Coordenador"
}
```

`name` é obrigatório, com até 255 caracteres.

Resposta **200**:

```json
{
  "success": true,
  "message": "Cargo atualizado com sucesso.",
  "data": true,
  "meta": null
}
```

## Cancelar cargo

`PATCH /position/:id/cancel`

Informe o UUID do cargo em `:id`. Sem body.
Define `isActive: false` e mantém o registro e seus vínculos.

Resposta **200**:

```json
{
  "success": true,
  "message": "Cargo cancelado com sucesso.",
  "data": true,
  "meta": null
}

```
## Permissões e erros
Leitura: LAB, ADMIN e OWNER. Criar, editar e cancelar: ADMIN e OWNER.

Erros comuns: **400** para campos inválidos, **401** para token ausente/inválido,
**403** para falta de permissão, **404** para cargo não encontrado e **409** para nome duplicado.

```json
{
  "success": false,
  "message": "Cargo não encontrado."
}
```
