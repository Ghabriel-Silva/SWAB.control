import { paginationSchema } from '../../../../shared/types/listPagination'
import * as yup from "yup"
import { BaseOperatorSchema } from "./base.operator"


export const GetOperatorSchema = BaseOperatorSchema.shape({
    name: yup
        .string()
        .optional(),

    position: yup
        .array()
        .transform((value, originalValue) => {
            if (typeof originalValue === 'string') {
                return [originalValue]
            }

            return value
        })
        .of(yup.string().uuid('Cargo deve ser valido'))
        .optional(),

    sector: yup
        .array()
        .transform((value, originalValue) => {
            if (typeof originalValue === 'string') {
                return [originalValue]
            }

            return value
        })
        .of(yup.string().uuid('Setor deve ser valido'))
        .optional(),
}).concat(paginationSchema)

export type GetOperatorType = yup.InferType<typeof GetOperatorSchema>