import { CreateUserType } from "../dto/schemas/create-user.schema"
import bcrypt from "bcrypt";
import UserRepository from "../repository/user.repository";
import AppError from "../../../shared/errors/AppError";
import { userMessages } from "../constants/user.messages";
import { MyJwtPayload } from "../../../shared/auth/types/auth.types";
import { UserRole } from "../domain/role.enum";
import { userSafe } from "../dto/types/userSafe";

import { canManageUserRole } from "../domain/user-management"

class CreateUser {
    constructor(
        private userRepository: UserRepository,
        private readonly saltRounds = Number(process.env.BCRYPT_SALT)

    ) { }
    async execute(data: CreateUserType, payload: MyJwtPayload) {
        //Pego os papeis permitidos para o usuário logado criar, exemplo: se o usuário logado for admin, ele só pode criar usuários com papel lab ou production
        if (!canManageUserRole(payload.role, data.role)) {
            throw new AppError(
                403, 
                userMessages.create.roleNotAllowed
            )
        }
        const requiresSector = data.role === UserRole.LAB || data.role === UserRole.PRODUCTION

        if (requiresSector && !data.sectorId) {
            throw new AppError(
                400, 
                userMessages.create.sectorRequired
            )
        }
        //Verifica se existe setor 
        if (data.sectorId && !await this.userRepository.existsActiveSector(payload.companyId, data.sectorId)) {
            throw new AppError(
                404, 
                userMessages.create.invalidSector
            )
        }
        //Valida se o email já exite 
        const emailIsValid = await this.userRepository.emailExist(data.email)

        if (emailIsValid) {
            throw new AppError(
                409, 
                userMessages.create.emailAlreadyExists
            )
        }

        //Valida se o hash da senha esta valido
        if (!this.saltRounds) {
            throw new Error("BCRYPT_SALT inválido")
        }
        const hash = await bcrypt.hash(data.password, this.saltRounds)

        const result: userSafe = await this.userRepository.createUser({
            ...data,
            password: hash
        }, payload)

        if (!result) {
            throw new AppError(
                400, 
                userMessages.create.error
            )
        }
        return result
    }
}

export default CreateUser
