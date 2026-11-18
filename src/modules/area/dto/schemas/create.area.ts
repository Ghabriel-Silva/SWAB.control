import * as yup from 'yup'
import { BaseAreaSchema, AreaNameSchema } from './base.area'

export const CreateAreaSchema = BaseAreaSchema.shape({
    name: AreaNameSchema.required('O nome é obrigatório')
})

export type CreateAreaType = yup.InferType<typeof CreateAreaSchema>
