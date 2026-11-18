import * as yup from 'yup'

export const GetPositionSchema = yup.object({
    page: yup.number()
        .typeError('page deve ser um número')
        .integer()
        .min(1)
        .default(
            1
        ),
    limit: yup.number()
        .typeError('limit deve ser um número')
        .integer()
        .min(1)
        .max(
            100
        )
        .default(
            10
        )
})

export type GetPositionType = yup.InferType<typeof GetPositionSchema>
