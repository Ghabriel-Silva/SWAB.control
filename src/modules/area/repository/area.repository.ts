import { Repository } from 'typeorm'
import { GetAreaType } from '../dto/schemas/get.area'
import { Area } from '../../../shared/database/entities/Area'
import { AppDataSource } from '../../../shared/database/data-source'
import { CreateAreaType } from '../dto/schemas/create.area'
import { UpdateAreaType } from '../dto/schemas/update.area'

class AreaRepository {
    private repository: Repository<Area>

    constructor() {
        this.repository = AppDataSource.getRepository(Area)
    }

    getAreas = (companyId: string, { page, limit }: GetAreaType) => {
        return this.repository.findAndCount({
            skip: page && limit ? (page - 1) * limit : undefined,
            take: limit,
            where: {
                company: {
                    id: companyId
                },
                isActive: true
            },
            order: {
                createdAt: 'ASC',
                id: 'ASC'
            }
        })
    }

    findById = async (companyId: string, id: string): Promise<Area | null> => {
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

    existName = async (companyId: string, name: string): Promise<Area | null> => {
        return this.repository.findOneBy({
            name,
            company: {
                id: companyId
            }
        })
    }

    createArea = async (companyId: string, data: CreateAreaType): Promise<Area> => {
        const record = this.repository.create({
            name: data.name,
            company: {
                id: companyId
            }
        })
        const saved = await this.repository.save(record)
        return {
            id: saved.id,
            name: saved.name, 
            isActive: saved.isActive,
            createdAt: saved.createdAt,
            updatedAt: saved.updatedAt
        } as Area
    }

    updateArea = async (companyId: string, id: string, data: UpdateAreaType) => {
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

    cancelArea = async (companyId: string, id: string) => {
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

export default AreaRepository
