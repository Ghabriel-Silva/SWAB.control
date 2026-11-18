import AppError from '../../../shared/errors/AppError'
import SectorRepository from '../repository/sector.repository'
import { SECTOR_MESSAGES } from '../constants.ts/sector.messages'

class CancelSector {
    constructor(private repository: SectorRepository) { }

    execute = async (companyId: string, id: string): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError(404, SECTOR_MESSAGES.NOT_FOUND)
        }

        if (!record.isActive) {
            return true
        }

        const result = await this.repository.cancelSector(companyId, id)
        if (!result.affected) {
            throw new AppError(404, SECTOR_MESSAGES.NOT_FOUND)
        }

        return true
    }
}

export default CancelSector
