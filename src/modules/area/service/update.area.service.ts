import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { UpdateAreaType } from '../dto/schemas/update.area'
import AreaRepository from '../repository/area.repository'
import { AREA_MESSAGES } from '../constants.ts/area.messages'

class UpdateArea {
    constructor(private repository: AreaRepository) { }

    execute = async (
        companyId: string,
        data: UpdateAreaType,
        id: string
    ): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError(404, AREA_MESSAGES.NOT_FOUND)
        }

        const name = data.name.trim().toUpperCase()
        const existing = await this.repository.existName(companyId, name)
        if (existing && existing.id !== id) {
            throw new AppError(409, AREA_MESSAGES.NAME_ALREADY_EXISTS)
        }

        try {
            const result = await this.repository.updateArea(companyId, id, {
                name
            })
            if (!result.affected) {
                throw new AppError(404, AREA_MESSAGES.NOT_FOUND)
            }

            return true
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, AREA_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}

export default UpdateArea
