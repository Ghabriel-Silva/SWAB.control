import * as yup from 'yup'
import { BaseSectorSchema, SectorNameSchema } from './base.sector'

export const UpdateSectorSchema = BaseSectorSchema.shape({
    name: SectorNameSchema.required('O nome é obrigatório')
})

export type UpdateSectorType = yup.InferType<typeof UpdateSectorSchema>
