import bcrypt from "bcrypt"
import { QueryFailedError } from "typeorm"
import { MyJwtPayload } from "../../../shared/auth/types/auth.types"
import AppError from "../../../shared/errors/AppError"
import { userMessages } from "../constants/user.messages"
import { UserRole } from "../domain/role.enum"
import { canManageUserRole } from "../domain/user-management"
import { UpdateUserType } from "../dto/schemas/update-user.schema"
import UserRepository from "../repository/user.repository"

class UpdateUser {
    constructor(
        private repository: UserRepository,
        private readonly saltRounds = Number(process.env.BCRYPT_SALT)
    ) { }

    async execute(id: string, data: UpdateUserType, actor: MyJwtPayload): Promise<boolean> {
        const user = await this.repository.findById(actor.companyId, id)
        if (!user?.isActive) {
            throw new AppError(
                404,
                userMessages.notFound
            )
        }
        const role = data.role ?? user.role
        if (!canManageUserRole(actor.role, user.role) || !canManageUserRole(actor.role, role)) {
            throw new AppError(
                403,
                userMessages.manageForbidden
            )
        }

        const sectorId = data.sectorId ?? user.sector?.id
        const requiresSector = role !== user.role && (role === UserRole.LAB || role === UserRole.PRODUCTION)
        if (requiresSector && !sectorId) {
            throw new AppError(
                400,
                userMessages.create.sectorRequired
            )
        }
        if (sectorId && (data.sectorId || requiresSector)
            && !await this.repository.existsActiveSector(actor.companyId, sectorId)) {
            throw new AppError(
                404,
                userMessages.create.invalidSector
            )
        }

        const changes = { ...data }
        if (data.password !== undefined) {
            if (!this.saltRounds) {
                throw new Error('BCRYPT_SALT inválido')
            }
            changes.password = await bcrypt.hash(data.password, this.saltRounds)
        }

        try {
            const result = await this.repository.updateUser(actor.companyId, id, user.role, changes)
            if (!result.affected) {
                throw new AppError(
                    409,
                    userMessages.concurrentChange
                )
            }
            return true
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, userMessages.create.emailAlreadyExists)
            }
            throw error
        }
    }
}

export default UpdateUser
