import { pagination, listMeta } from '../../../shared/types/listPagination'
import { GetSectorType } from '../dto/schemas/get.sector'
import SectorRepository from '../repository/sector.repository'

class GetSector {
    constructor(private repository: SectorRepository) { }

    execute = async (
        companyId: string,
        query: GetSectorType
    ) => {
        const params = pagination(query)
        const { data, total } = await this.repository.getSectors(companyId, params)
        return { data, meta: listMeta(params, total) }
    }

}

export default GetSector
