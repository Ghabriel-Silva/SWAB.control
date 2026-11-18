import * as yup from "yup"
import { UserRole } from "../../domain/role.enum"

export const createUserSchema = yup.object({
    name: yup
        .string()
        .required('O nome é Obrigatório'),
    email: yup
        .string()
        .email()
        .required("Email é obrigatório"),
    password: yup
        .string()
        .min(6, 'A senha deve ter mais de 6 digitos')
        .required("Senha é obrigatória"),
    role: yup.string().oneOf(
        [UserRole.ADMIN, UserRole.LAB, UserRole.PRODUCTION],
        'Os valores devem ser ADMIN, LAB ou PRODUCTION'
    ).required(),
    sectorId: yup
        .string()
        .uuid('Setor inválido')
        .when('role', {
            is: (role: UserRole) => role === UserRole.LAB || role === UserRole.PRODUCTION,
            then: schema => schema.required('Setor é obrigatório para LAB e PRODUCTION'),
            otherwise: schema => schema.optional()
        })
}).stripUnknown()

export type CreateUserType = yup.InferType<typeof createUserSchema>
