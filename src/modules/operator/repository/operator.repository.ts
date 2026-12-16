import { Repository, UpdateResult } from "typeorm"
import { Operator } from "../../../shared/database/entities/Operator"
import { AppDataSource } from "../../../shared/database/data-source"
import { CreateOperatorType } from "../dto/schemas/create.operator"
import { UpdateOperatorType } from "../dto/schemas/update.operator"
import { GetOperatorType } from "../dto/schemas/get.operator"
import { FilterResponseRepo } from "../../../shared/types/repository.filter"


class OperatorRepository {
    private operatorRepository: Repository<Operator>

    constructor() {
        this.operatorRepository = AppDataSource.getRepository(Operator)
    }

    getOperator = async (companyId: string, dataParams: GetOperatorType): Promise<FilterResponseRepo<Operator[]>> => {
        const query = this.operatorRepository
            .createQueryBuilder('operator')
            .leftJoinAndSelect('operator.sector', 'sector')
            .leftJoinAndSelect('operator.position', 'position')
            .where('operator.company = :companyId', { companyId: companyId })
            .orderBy('operator.createdAt', 'ASC')
            .addOrderBy('operator.id', 'ASC')

        if (dataParams.page && dataParams.limit) {
            query.skip((dataParams.page - 1) * dataParams.limit).take(dataParams.limit)
        }

        if (dataParams.sector) {
            query.andWhere('sector.id IN (:...sectorId)', {
                sectorId: dataParams.sector
            })
        }
        if (dataParams.position) {
            query.andWhere('position.id IN (:...positionId)', {
                positionId: dataParams.position
            })
        }
        query.andWhere('operator.isActive = :isActive', { isActive: true })
        if (dataParams.name) {
            query.andWhere('operator.name LIKE :name', {
                name: `%${dataParams.name}%`
            })
        }

        const [operators, total] = await query.getManyAndCount()

        return {
            data: operators,
            total
        } as FilterResponseRepo<Operator[]>

    }

    createOperator = async (companyId: string, data: CreateOperatorType): Promise<Operator> => {
        const createOperator = this.operatorRepository.create({
            company: {
                id: companyId
            },
            sector: {
                id: data.sector
            },
            position: {
                id: data.position
            },
            name: data.name
        })

        return this.operatorRepository.save(createOperator)
    }



    findById = async (
        operatorId: string,
        companyId: string
    ): Promise<Operator | null> => {

        return await this.operatorRepository.findOne({
            where: {
                id: operatorId,
                company: {
                    id: companyId
                }
            }
        })
    }

    existName = async (companyId: string, name: string): Promise<Operator | null> => {
        return this.operatorRepository.findOne({
            where: {
                name: name,
                company: {
                    id: companyId
                }
            }

        })
    }

    updateOperator = async (idOperator: string, data: UpdateOperatorType): Promise<UpdateResult> => {
        return await this.operatorRepository.update(
            {
                id: idOperator
            },
            {
                sector: {
                    id: data.sector
                },
                position: {
                    id: data.position
                },
                isActive: data.isActive,
                name: data.name
            }
        )

    }
}

export default OperatorRepository
