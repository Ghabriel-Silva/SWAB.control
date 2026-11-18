import * as yup from "yup"
import { BaseOperatorSchema } from "./base.operator"


export const UpdateOperatorSchema = BaseOperatorSchema.shape({
    name: yup
        .string()
        .optional(),

    position: yup
        .string()
        .uuid('O id deve ser no formado uuid')
        .optional(),

    sector: yup
        .string()
        .uuid('O id deve ser no formado uuid')
        .optional(),

    isActive: yup
        .boolean()
        .optional(),
})

export type UpdateOperatorType = yup.InferType<typeof UpdateOperatorSchema>