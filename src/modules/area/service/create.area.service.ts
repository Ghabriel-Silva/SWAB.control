import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { CreateAreaType } from '../dto/schemas/create.area'
import AreaRepository from '../repository/area.repository'
import { AREA_MESSAGES } from '../constants.ts/area.messages'

export class CreateArea {
    constructor(private repository: AreaRepository) { }

    execute = async (companyId: string, data: CreateAreaType) => {
        const name = data.name.trim().toUpperCase()
        if (await this.repository.existName(companyId, name)) {
            throw new AppError(409, AREA_MESSAGES.NAME_ALREADY_EXISTS)
        }
        try {
            return await this.repository.createArea(companyId, {
                name
            })
        } catch (error) {
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, AREA_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}
