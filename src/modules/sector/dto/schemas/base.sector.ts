import * as yup from 'yup'

export const SectorNameSchema = yup.string()
    .trim()
    .min(1, 'Informe o nome')
    .max(
        100,
        'O nome deve conter no máximo 100 caracteres'
    )

export const BaseSectorSchema = yup.object({
    name: SectorNameSchema
})
