import * as yup from 'yup'
import { BaseAreaSchema, AreaNameSchema } from './base.area'

export const UpdateAreaSchema = BaseAreaSchema.shape({
    name: AreaNameSchema.required('O nome é obrigatório')
})

export type UpdateAreaType = yup.InferType<typeof UpdateAreaSchema>
