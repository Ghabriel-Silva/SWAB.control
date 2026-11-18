import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { UpdateSectorType } from '../dto/schemas/update.sector'
import SectorRepository from '../repository/sector.repository'
import { SECTOR_MESSAGES } from '../constants.ts/sector.messages'

class UpdateSector {
    constructor(private repository: SectorRepository) { }

    execute = async (
        companyId: string,
        data: UpdateSectorType,
        id: string
    ): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError(404, SECTOR_MESSAGES.NOT_FOUND)
        }

        const name = data.name.trim().toUpperCase()
        const existing = await this.repository.existName(companyId, name)
        if (existing && existing.id !== id) {
            throw new AppError(409, SECTOR_MESSAGES.NAME_ALREADY_EXISTS)
        }

        try {
            const result = await this.repository.updateSector(companyId, id, {
                name
            })
            if (!result.affected) {
                throw new AppError(404, SECTOR_MESSAGES.NOT_FOUND)
            }

            return true
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, SECTOR_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}

export default UpdateSector
