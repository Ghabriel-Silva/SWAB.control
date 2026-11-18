import { Sector } from '../../../shared/database/entities/Sector'
import { SwabFilterResponse } from '../../../shared/types/filters.response'
import { GetSectorType } from '../dto/schemas/get.sector'
import SectorRepository from '../repository/sector.repository'

class GetSector {
    constructor(private repository: SectorRepository) { }

    execute = async (
        companyId: string,
        query: GetSectorType
    ): Promise<SwabFilterResponse<Sector[]>> => {
        const page = query.page ?? 1
        const limit = query.limit ?? 10
        const result = await this.repository.getSectors(
            companyId,
            {
                page,
                limit
            }
        )
        return {
            data: result.data,
            meta: {
                page,
                limit,
                total: result.total,
                totalPages: Math.ceil(result.total / limit)
            }
        }
    }

}

export default GetSector
