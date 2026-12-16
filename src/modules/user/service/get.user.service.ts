import { pagination, listMeta } from '../../../shared/types/listPagination'
import type { ListQuery } from '../../../shared/types/listPagination'
import UserRepository from "../repository/user.repository";



class GetUser {
    constructor(private userRepository: UserRepository) { }

    execute = async (companyId: string, query: ListQuery) => {
        const params = pagination(query)
        const [data, total] = await this.userRepository.getUser(companyId, params)
        return { data, meta: listMeta(params, total) }
    }

}

export default GetUser