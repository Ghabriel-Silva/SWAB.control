import * as yup from 'yup'
import { BasePositionSchema, PositionNameSchema } from './base.position'

export const UpdatePositionSchema = BasePositionSchema.shape({
    name: PositionNameSchema.required('O nome é obrigatório')
})

export type UpdatePositionType = yup.InferType<typeof UpdatePositionSchema>
