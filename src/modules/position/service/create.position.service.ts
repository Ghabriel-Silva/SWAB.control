import { QueryFailedError } from 'typeorm'
import AppError from '../../../shared/errors/AppError'
import { CreatePositionType } from '../dto/schemas/create.position'
import PositionRepository from '../repository/position.repository'
import { POSITION_MESSAGES } from '../constants.ts/position.messages'

export class CreatePosition {
    constructor(private repository: PositionRepository) { }

    execute = async (companyId: string, data: CreatePositionType) => {
        const name = data.name.trim().toUpperCase()

        const existing = await this.repository.existName(companyId, name)

        if (existing) {
            if (existing.isActive === false) {
                throw new AppError(
                    409,
                    'Já existe um cadastro com esse nome, mas está inativo. Acesse as configurações para reativá-lo.'
                )
            }

            throw new AppError(
                409,
                POSITION_MESSAGES.NAME_ALREADY_EXISTS
            )
        }
        try {
            return await this.repository.createPosition(
                companyId, { name }
            )
        } catch (error) {
            //se o error vim do TypeORM e for um erro de duplicidade de entrada, lança um AppError com status 409 e a mensagem apropriada
            if (error instanceof QueryFailedError && error.driverError.code === 'ER_DUP_ENTRY') {
                throw new AppError(409, POSITION_MESSAGES.NAME_ALREADY_EXISTS)
            }
            throw error
        }
    }
}
