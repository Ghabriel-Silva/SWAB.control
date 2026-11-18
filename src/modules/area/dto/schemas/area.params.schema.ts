import * as yup from 'yup'

export const areaIdParamsSchema = yup.object({
    id: yup.string()
        .uuid('ID inválido')
        .required('O ID é obrigatório')
})
