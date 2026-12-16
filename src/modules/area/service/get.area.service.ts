import { pagination, listMeta } from '../../../shared/types/listPagination'
import { GetAreaType } from '../dto/schemas/get.area'
import AreaRepository from '../repository/area.repository'

class GetArea {
    constructor(private repository: AreaRepository) { }

    execute = async (companyId: string, query: GetAreaType) => {
        const params = pagination(query)
        const [data, total] = await this.repository.getAreas(companyId, params)
        return { data, meta: listMeta(params, total) }
    }
}

export default GetArea
