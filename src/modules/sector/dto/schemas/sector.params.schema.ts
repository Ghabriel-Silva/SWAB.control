import * as yup from 'yup'

export const sectorIdParamsSchema = yup.object({
    id: yup.string()
        .uuid('ID inválido')
        .required('O ID é obrigatório')
})
