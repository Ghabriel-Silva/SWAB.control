import * as yup from "yup"
import { UserRole } from "../../domain/role.enum"

export const userIdParamsSchema = yup.object({
    id: yup.string().uuid('ID de usuário inválido').required('ID de usuário obrigatório')
})

export const updateUserSchema = yup.object({
    name: yup.
        string()
        .trim()
        .min(1)
        .max(50),
    email: yup
        .string()
        .trim()
        .email()
        .min(1)
        .max(50),
    password: yup
        .string()
        .min(6).test(
            'bcrypt-length',
            'A senha deve ter no máximo 72 bytes',
            value => value === undefined || Buffer.byteLength(value, 'utf8') <= 72
        ),
    role: yup
        .mixed<UserRole>().oneOf([UserRole.ADMIN, UserRole.LAB, UserRole.PRODUCTION]),
    sectorId: yup
        .string()
        .uuid('Setor inválido')
        .min(1)
})
    .stripUnknown()
    .required()
    .test(
        'has-changes',
        'Informe pelo menos um campo para atualizar',
        value => Object.keys(value).length > 0
    )

export type UpdateUserType = yup.InferType<typeof updateUserSchema>
