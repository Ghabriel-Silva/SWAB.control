import { pagination, listMeta } from '../../../shared/types/listPagination'
import AppError from "../../../shared/errors/AppError"
import { GetOperatorType } from "../dto/schemas/get.operator"
import OperatorRepository from "../repository/operator.repository"


class GetOperator {
    constructor(private operatorRepository: OperatorRepository) { }

    execute = async (companyId: string, dataQuery: GetOperatorType) => {
        const params = pagination(dataQuery)
        const resp = await this.operatorRepository.getOperator(companyId, { ...dataQuery, ...params })

        if (resp.data.length === 0) {
            throw new AppError(
                404,
                'Nenhum Operador encontrado'
            )
        }

        return {
            data: resp.data,
            meta: listMeta(params, resp.total)
        }
    }
}

export default GetOperator