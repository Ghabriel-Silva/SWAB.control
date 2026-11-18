import { MyJwtPayload } from "../../../shared/auth/types/auth.types"
import AppError from "../../../shared/errors/AppError"
import { userMessages } from "../constants/user.messages"
import { canManageUserRole } from "../domain/user-management"
import UserRepository from "../repository/user.repository"

class CancelUser {
    constructor(private repository: UserRepository) { }

    async execute(id: string, actor: MyJwtPayload): Promise<boolean> {
        const user = await this.repository.findById(actor.companyId, id)
        if (!user) {
            throw new AppError(
                404,
                userMessages.notFound
            )
        }
        if (!canManageUserRole(actor.role, user.role)) {
            throw new AppError(
                403,
                userMessages.manageForbidden
            )
        }
        if (!user.isActive) {
            return true
        }

        const result = await this.repository.cancelUser(actor.companyId, id, user.role)
        
        if (!result.affected) {
            const current = await this.repository.findById(actor.companyId, id)
            if (!current || current.isActive || !canManageUserRole(actor.role, current.role)) {
                throw new AppError(
                    409,
                    userMessages.concurrentChange
                )
            }
        }
        return true
    }
}

export default CancelUser
