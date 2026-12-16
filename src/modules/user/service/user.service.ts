import type { ListQuery } from '../../../shared/types/listPagination'
import CreateUser from "./create.user.service";
import GetUser from "./get.user.service";
import { CreateUserType } from "../dto/schemas/create-user.schema";
import { MyJwtPayload } from "../../../shared/auth/types/auth.types";
import UpdateUser from "./update.user.service";
import CancelUser from "./cancel.user.service";
import { UpdateUserType } from "../dto/schemas/update-user.schema";

class UserService {
    constructor(
        private userCreate: CreateUser,
        private userGet: GetUser,
        private userUpdate: UpdateUser,
        private userCancel: CancelUser

    ) { }
    async create(data: CreateUserType, payload: MyJwtPayload) {
        return this.userCreate.execute(data, payload)
    }
    async update(id: string, data: UpdateUserType, payload: MyJwtPayload) {
        return this.userUpdate.execute(id, data, payload)
    }

    async cancel(id: string, payload: MyJwtPayload) {
        return this.userCancel.execute(id, payload)
    }

    async getUser(companyId: string, query: ListQuery) {
        return this.userGet.execute(companyId, query)
    }
}

export default UserService
