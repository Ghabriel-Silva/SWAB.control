import { OperatorPosition } from '../../../shared/database/entities/OperatorPosition'
import { SwabFilterResponse } from '../../../shared/types/filters.response'
import { GetPositionType } from '../dto/schemas/get.position'
import PositionRepository from '../repository/position.repository'

class GetPosition {
    constructor(private repository: PositionRepository) { }

    execute = async (
        companyId: string,
        query: GetPositionType
    ): Promise<SwabFilterResponse<OperatorPosition[]>> => {
        const page = query.page ?? 1
        const limit = query.limit ?? 10
        const result = await this.repository.getPositions(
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

export default GetPosition
