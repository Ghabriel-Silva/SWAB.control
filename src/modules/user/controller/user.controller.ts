import type { ListQuery } from '../../../shared/types/listPagination'
import { Request, Response } from "express";
import { successResponse } from "../../../shared/responses/success";
import UserService from "../service/user.service";
import { MyJwtPayload } from "../../../shared/auth/types/auth.types";
import { CreateUserType } from "../dto/schemas/create-user.schema";
import { userMessages } from "../constants/user.messages";
import { Params } from "../../../shared/types/params.type";
import { UpdateUserType } from "../dto/schemas/update-user.schema";

class UserController {
    constructor(private userService: UserService) { }
    createUser = async (req: Request, res: Response) => {
        const result = await this.userService.create(
            req.body as CreateUserType,
            req.user as MyJwtPayload
        )
        res.status(201).json(
            successResponse(
                result, userMessages.create.success
            )
        )
    }

    updateUser = async (req: Request<Params>, res: Response) => {
        const result = await this.userService.update(req.params.id, req.body as UpdateUserType, req.user!)
        res.json(successResponse(result, userMessages.updateSuccess))
    }

    cancelUser = async (req: Request<Params>, res: Response) => {
        const result = await this.userService.cancel(req.params.id, req.user!)
        res.json(successResponse(result, userMessages.cancelSuccess))
    }

    getUser = async (req: Request, res: Response) => {
        const paylod = req.user as MyJwtPayload

        const resp = await this.userService.getUser(paylod.companyId, req.query as ListQuery)
        res.json(
            successResponse(
                resp.data,
                'Usuários encontrados',
                resp.meta
            )
        )
    }
}
export default UserController
