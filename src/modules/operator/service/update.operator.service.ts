import PositionRepository from "../../position/repository/position.repository";
import SectorRepository from "../../sector/repository/sector.repository";
import { Operator } from "../../../shared/database/entities/Operator";
import AppError from "../../../shared/errors/AppError";
import { UpdateOperatorType } from "../dto/schemas/update.operator";
import OperatorRepository from "../repository/operator.repository";
import { OPERATOR_MESSAGES } from "../constants.ts/operator.messages";
import { UpdateResult } from "typeorm";



class UpdateOperator {
    constructor(
        private operatorRepository: OperatorRepository,
        private positionRepository: PositionRepository,
        private sectorRepository: SectorRepository
    ) { }
    execute = async (companyId: string, data: UpdateOperatorType, id: string): Promise<boolean> => {
        //Buscar os dados atuais do operador 
        const operatorData: Operator | null = await this.getOperatorById(id, companyId)

        //valido se o nome é igual ao que tenho no sistema se for passa, se não for valido se o nome consta no sistema
        if (data.name !== undefined
            && data.name.trim().toLowerCase()
            !== operatorData.name.toLowerCase()
        ) {
            const validNameExiste = await this.operatorRepository.existName(
                companyId,
                data.name,
            )

            if (validNameExiste) {
                throw new AppError(
                    409,
                    OPERATOR_MESSAGES.UPDATE.NAME_ALREADY_EXISTS(data.name.trim())
                )
            }
        }


        //Verificar se o setor está ativo e pertence à empresa
        if (data.sector !== undefined) {
            await this.existSector(companyId, data.sector)
        }

        //validar se a possition existe 
        if (data.position !== undefined) {
            await this.existPosition(companyId, data.position)
        }


        const operator: UpdateResult = await this.operatorRepository.updateOperator(operatorData.id, data)

        if (operator.affected === 0) {
            throw new AppError(
                500,
                OPERATOR_MESSAGES.UPDATE.UPDATE_ERROR
            )
        }

        return true
    }

    getOperatorById = async (operatorId: string, companyId: string): Promise<Operator> => {
        const operatorData: Operator | null = await this.operatorRepository.findById(operatorId, companyId)

        if (!operatorData) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.UPDATE.OPERATOR_NOT_FOUND
            )
        }

        return operatorData
    }

    existSector = async (companyId: string, sectorId: string): Promise<void> => {
        const existSector = await this.sectorRepository.existsActiveById(
            companyId,
            sectorId
        )
        if (!existSector) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.UPDATE.INVALID_SECTOR
            )
        }
    }

    existPosition = async (companyId: string, positionId: string): Promise<void> => {
        const existPosition = await this.positionRepository.existsActiveById(
            companyId,
            positionId
        )
        if (!existPosition) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.UPDATE.INVALID_CARGO
            )
        }
    }
}

export default UpdateOperator
