import { Repository } from 'typeorm'
import { Sector } from '../../../shared/database/entities/Sector'
import { AppDataSource } from '../../../shared/database/data-source'
import { FilterResponseRepo } from '../../../shared/types/repository.filter'
import { CreateSectorType } from '../dto/schemas/create.sector'
import { UpdateSectorType } from '../dto/schemas/update.sector'
import { GetSectorType } from '../dto/schemas/get.sector'

class SectorRepository {
    private repository: Repository<Sector>

    constructor() {
        this.repository = AppDataSource.getRepository(Sector)
    }

    getSectors = async (
        companyId: string,
        query: GetSectorType
    ): Promise<FilterResponseRepo<Sector[]>> => {
        const [data, total] = await this.repository.findAndCount({
            where: {
                company: {
                    id: companyId
                },
                isActive: true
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

    findById = async (companyId: string, id: string): Promise<Sector | null> => {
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

    existName = async (companyId: string, name: string): Promise<Sector | null> => {
        return this.repository.findOneBy({
            name,
            company: {
                id: companyId
            }
        })
    }

    createSector = async (companyId: string, data: CreateSectorType): Promise<Sector> => {
        const record = this.repository.create({
            name: data.name,
            company: {
                id: companyId
            }
        })
        const recordSector = await this.repository.save(record)
        return {
            id: recordSector.id,
            name: recordSector.name,
            isActive: recordSector.isActive,
            createdAt: recordSector.createdAt,
            updatedAt: recordSector.updatedAt,
        } as Sector
    }

    updateSector = async (companyId: string, id: string, data: UpdateSectorType) => {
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

    cancelSector = async (companyId: string, id: string) => {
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

export default SectorRepository
