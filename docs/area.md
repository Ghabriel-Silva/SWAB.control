# Area — áreas que agrupam localizações

Base local: `http://localhost:8080/area`.
Todas as rotas exigem `Authorization: Bearer SEU_TOKEN`.
A empresa é obtida do token. Para enviar body, use `Content-Type: application/json`.

| Método | Rota | Permissões | Dados esperados |
| --- | --- | --- | --- |
| GET | `/area` | ADMIN, OWNER, LAB | Sem corpo ou parâmetros |
| POST | `/area` | ADMIN, OWNER | Body com `name` |
| PATCH | `/area/:id` | ADMIN, OWNER | UUID da área e body com `name` |
| PATCH | `/area/:id/cancel` | ADMIN, OWNER | UUID da área; sem body |

## Criar ou atualizar

Exemplo de body:

```json
{
  "name": "Área de silos"
}
```

O nome é obrigatório, com até 100 caracteres e sem conteúdo vazio. Espaços das extremidades são removidos e o nome é salvo em maiúsculas. Não pode repetir na mesma empresa, inclusive se a área existente estiver cancelada.

A criação retorna **201**, com a área em `data`. A atualização retorna **200**, com `data: true`. Ambas seguem o formato `{ "success": true, "message": "...", "data": ..., "meta": null }`.

## Listar

`GET /area` retorna apenas áreas ativas da empresa, ordenadas por criação crescente.

Resposta **200**:

```json
{
  "success": true,
  "message": "Nenhuma área encontrada.",
  "data": [],
  "meta": null
}
```

## Cancelar

`PATCH /area/:id/cancel` define `isActive: false`, preservando as localizações vinculadas. Repetir o cancelamento retorna sucesso. Resposta **200**:

```json
{
  "success": true,
  "message": "Área cancelada com sucesso.",
  "data": true,
  "meta": null
}
```

## Erros

| Status | Motivo |
| --- | --- |
| 400 | Nome ou UUID inválido |
| 401 | Token ausente ou inválido |
| 403 | Perfil sem permissão, incluindo PRODUCTION neste módulo |
| 404 | Área não encontrada na empresa ao atualizar ou cancelar |
| 409 | Nome já utilizado na mesma empresa |
| 500 | Erro interno inesperado |

Formato: `{ "success": false, "message": "Área não encontrada." }`.
