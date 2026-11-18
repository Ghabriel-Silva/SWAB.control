import * as yup from 'yup'

export const positionIdParamsSchema = yup.object({
    id: yup.string()
        .uuid('ID inválido')
        .required('O ID é obrigatório')
})
