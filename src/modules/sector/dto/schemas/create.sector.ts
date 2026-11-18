import * as yup from 'yup'
import { BaseSectorSchema, SectorNameSchema } from './base.sector'

export const CreateSectorSchema = BaseSectorSchema.shape({
    name: SectorNameSchema.required('O nome é obrigatório')
})

export type CreateSectorType = yup.InferType<typeof CreateSectorSchema>
