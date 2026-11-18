import PositionRepository from "../../position/repository/position.repository";
import SectorRepository from "../../sector/repository/sector.repository";
import { Operator } from "../../../shared/database/entities/Operator";
import AppError from "../../../shared/errors/AppError";
import { OPERATOR_MESSAGES } from "../constants.ts/operator.messages";
import { CreateOperatorType } from "../dto/schemas/create.operator";
import OperatorRepository from "../repository/operator.repository";


export class CreateOperator {
    constructor(
        private operatorRepository: OperatorRepository,
        private positionRepository: PositionRepository,
        private sectorRepository: SectorRepository
    ) { }

    execute = async (companyId: string, data: CreateOperatorType): Promise<Operator> => {

        await this.existePosition(companyId, data.position)
        await this.existeSector(companyId, data.sector)

        //valida se o nome ja existe um nome igual 
        await this.existeName(companyId, data.name)

        //Criar usuario
        const create = await this.operatorRepository.createOperator(companyId, data)

        if (!create) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.CREATE.CREATE_ERROR
            )
        }

        return create
    }

    existePosition = async (companyId: string, positionId: string): Promise<void> => {
        const position = await this.positionRepository.existsActiveById(
            companyId,
            positionId
        )

        if (!position) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.CREATE.INVALID_CARGO
            )
        }
    }

    existeSector = async (companyId: string, sectorId: string): Promise<void> => {
        const sector = await this.sectorRepository.existsActiveById(
            companyId,
            sectorId
        )

        if (!sector) {
            throw new AppError(
                404,
                OPERATOR_MESSAGES.CREATE.INVALID_SECTOR
            )
        }
    }

    existeName = async (companyId: string, name: string): Promise<void> => {
        const normalizadName: string = name.toLowerCase().trim()
        const nameExist = await this.operatorRepository.existName(companyId, normalizadName)

        if (nameExist) {
            throw new AppError(
                409,
                OPERATOR_MESSAGES.CREATE.NAME_ALREADY_EXISTS(normalizadName)
            )
        }
    }
}
