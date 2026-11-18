import * as yup from 'yup'

export const PositionNameSchema = yup.string()
    .trim()
    .min(1, 'Informe o nome')
    .max(
        255,
        'O nome deve conter no máximo 255 caracteres'
    )

export const BasePositionSchema = yup.object({
    name: PositionNameSchema
})
