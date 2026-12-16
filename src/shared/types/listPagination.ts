import * as yup from 'yup'

export const paginationSchema = yup.object({
    page: yup.number().integer().min(1).optional(),
    limit: yup.number().integer().min(1).max(100).optional()
})

export type ListQuery = yup.InferType<typeof paginationSchema>

export function pagination(query: ListQuery) {
    if (query.page == null && query.limit == null) return {}
    const page = query.page ?? 1
    const limit = query.limit ?? 10
    return { page, limit }
}

export function listMeta({ page, limit }: ListQuery, total: number) {
    if (!page || !limit) return null
    return { page, limit, total, totalPages: Math.ceil(total / limit) }
}
