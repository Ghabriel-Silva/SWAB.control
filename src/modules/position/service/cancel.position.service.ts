import AppError from '../../../shared/errors/AppError'
import PositionRepository from '../repository/position.repository'
import { POSITION_MESSAGES } from '../constants.ts/position.messages'

class CancelPosition {
    constructor(private repository: PositionRepository) { }

    execute = async (companyId: string, id: string): Promise<boolean> => {
        const record = await this.repository.findById(companyId, id)
        if (!record) {
            throw new AppError
                (
                    404,
                    POSITION_MESSAGES.NOT_FOUND
                )
        }

        //Aqui no caso se enviar o id de uma posição que já está cancelada, não vai
        //  dar erro, apenas retorna true
        if (!record.isActive) {
            return true
        }

        const result = await this.repository.cancelPosition(companyId, id)
        if (!result.affected) {
            throw new AppError(404, POSITION_MESSAGES.NOT_FOUND)
        }

        return true
    }
}

export default CancelPosition
