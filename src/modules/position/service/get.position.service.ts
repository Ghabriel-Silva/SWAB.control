import { pagination, listMeta } from '../../../shared/types/listPagination'
import { GetPositionType } from '../dto/schemas/get.position'
import PositionRepository from '../repository/position.repository'

class GetPosition {
    constructor(private repository: PositionRepository) { }

    execute = async (
        companyId: string,
        query: GetPositionType
    ) => {
        const params = pagination(query)
        const { data, total } = await this.repository.getPositions(companyId, params)
        return { data, meta: listMeta(params, total) }
    }

}

export default GetPosition
