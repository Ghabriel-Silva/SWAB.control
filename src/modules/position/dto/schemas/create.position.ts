import * as yup from 'yup'
import { BasePositionSchema, PositionNameSchema } from './base.position'

export const CreatePositionSchema = BasePositionSchema.shape({
    name: PositionNameSchema.required('O nome é obrigatório')
})

export type CreatePositionType = yup.InferType<typeof CreatePositionSchema>
