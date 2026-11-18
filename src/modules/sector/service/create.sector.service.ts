import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { CreateSectorType } from '../dto/schemas/create.sector'
import SectorRepository from '../repository/sector.repository'
import { SECTOR_MESSAGES } from '../constants.ts/sector.messages'

export class CreateSector {
    constructor(private repository: SectorRepository) { }

    execute = async (companyId: string, data: CreateSectorType) => {
        const name = data.name.trim().toUpperCase()
        if (await this.repository.existName(companyId, name)) {
            throw new AppError(409, SECTOR_MESSAGES.NAME_ALREADY_EXISTS)
        }
        try {
            return await this.repository.createSector(companyId, {
                name
            })
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, SECTOR_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}
