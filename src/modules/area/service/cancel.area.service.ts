import AppError from '../../../shared/errors/AppError'
import AreaRepository from '../repository/area.repository'
import { AREA_MESSAGES } from '../constants.ts/area.messages'

class CancelArea {
    constructor(private repository: AreaRepository) { }

    execute = async (companyId: string, id: string): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError(404, AREA_MESSAGES.NOT_FOUND)
        }

        if (!record.isActive) {
            return true
        }

        const result = await this.repository.cancelArea(companyId, id)
        if (!result.affected) {
            throw new AppError(404, AREA_MESSAGES.NOT_FOUND)
        }

        return true
    }
}

export default CancelArea
