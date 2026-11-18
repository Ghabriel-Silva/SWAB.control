import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { UpdatePositionType } from '../dto/schemas/update.position'
import PositionRepository from '../repository/position.repository'
import { POSITION_MESSAGES } from '../constants.ts/position.messages'

class UpdatePosition {
    constructor(private repository: PositionRepository) { }

    execute = async (
        companyId: string,
        data: UpdatePositionType,
        id: string
    ): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError(404, POSITION_MESSAGES.NOT_FOUND)
        }

        const name = data.name.trim().toUpperCase()
        const existing = await this.repository.existName(companyId, name)
        if (existing && existing.id !== id) {
            throw new AppError(409, POSITION_MESSAGES.NAME_ALREADY_EXISTS)
        }

        try {
            const result = await this.repository.updatePosition(companyId, id, {
                name
            })
            if (!result.affected) {
                throw new AppError(404, POSITION_MESSAGES.NOT_FOUND)
            }

            return true
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, POSITION_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}

export default UpdatePosition
