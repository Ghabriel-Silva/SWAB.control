import { Repository } from 'typeorm'
import { OperatorPosition } from '../../../shared/database/entities/OperatorPosition'
import { AppDataSource } from '../../../shared/database/data-source'
import { FilterResponseRepo } from '../../../shared/types/repository.filter'
import { CreatePositionType } from '../dto/schemas/create.position'
import { UpdatePositionType } from '../dto/schemas/update.position'
import { GetPositionType } from '../dto/schemas/get.position'

class PositionRepository {
    private repository: Repository<OperatorPosition>

    constructor() {
        this.repository = AppDataSource.getRepository(OperatorPosition)
    }

    getPositions = async (
        companyId: string,
        query: GetPositionType
    ): Promise<FilterResponseRepo<OperatorPosition[]>> => {
        const [data, total] = await this.repository.findAndCount({
            where: {
                company: {
                    id: companyId
                },
                isActive: true
            },
            select: {
                id: true,
                name: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            },
            order: {
                createdAt: 'ASC',
                id: 'ASC'
            },
            skip: query.page && query.limit ? (query.page - 1) * query.limit : undefined,
            take: query.limit
        })

        return {
            data,
            total
        }
    }

    findById = async (
        companyId: string,
        id: string
    ): Promise<OperatorPosition | null> => {
        return this.repository.findOneBy({
            id,
            company: {
                id: companyId
            }
        })
    }

    existsActiveById = async (
        companyId: string,
        id: string
    ): Promise<boolean> => {
        return this.repository.exists({
            where: {
                id,
                company: {
                    id: companyId
                },
                isActive: true
            }
        })
    }

    existName = async (
        companyId: string,
        name: string
    ): Promise<OperatorPosition | null> => {
        return this.repository.findOne({
            where: {
                name,
                company: {
                    id: companyId
                }
            }
        })
    }

    createPosition = async (
        companyId: string,
        data: CreatePositionType
    ): Promise<OperatorPosition> => {
        const record = this.repository.create({
            name: data.name,
            company: {
                id: companyId
            }
        })

        const recordPossition = await this.repository.save(record)
        return {
            id: recordPossition.id,
            name: recordPossition.name,
            createdAt: recordPossition.createdAt,
            updatedAt: recordPossition.updatedAt,
            isActive: recordPossition.isActive
        } as OperatorPosition
    }

    updatePosition = async (companyId: string, id: string, data: UpdatePositionType) => {
        return this.repository.update(
            {
                id,
                company: {
                    id: companyId
                }
            },
            {
                name: data.name
            }
        )
    }

    cancelPosition = async (companyId: string, id: string) => {
        return this.repository.update(
            {
                id,
                company: {
                    id: companyId
                }
            },
            {
                isActive: false
            }
        )
    }
}

export default PositionRepository
