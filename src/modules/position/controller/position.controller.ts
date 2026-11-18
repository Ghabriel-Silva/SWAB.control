import { Request, Response } from 'express'
import { successResponse } from '../../../shared/responses/success'
import { Params } from '../../../shared/types/params.type'
import PositionService from '../service/position.service'
import { GetPositionType } from '../dto/schemas/get.position'
import { CreatePositionType } from '../dto/schemas/create.position'
import { UpdatePositionType } from '../dto/schemas/update.position'
import { POSITION_MESSAGES } from '../constants.ts/position.messages'
import { MyJwtPayload } from '../../../shared/auth/types/auth.types'

class PositionController {
    constructor(private service: PositionService) { }

    getPositions = async (req: Request, res: Response) => {
        const query= req.query as unknown as GetPositionType
        const result = await this.service.getPositions(req.user!.companyId, query)
        res.json(
            successResponse(
                result.data,
                result.data.length ? POSITION_MESSAGES.GET_SUCCESS : POSITION_MESSAGES.GET_EMPTY,
                result.meta
            )
        )
    }

    createPosition = async (req: Request, res: Response) => {
        const result = await this.service.createPosition(
            req.user!.companyId,
            req.body as CreatePositionType
        )
        
        res.status(201).json(
            successResponse(result, POSITION_MESSAGES.CREATE_SUCCESS)
        )
    }

    updatePosition = async (req: Request<Params>, res: Response) => {
        const result = await this.service.updatePosition(
            req.user!.companyId,
            req.body as UpdatePositionType,
            req.params.id
        )
        res.json(successResponse(result, POSITION_MESSAGES.UPDATE_SUCCESS))
    }

    cancelPosition = async (req: Request<Params>, res: Response) => {
        const result = await this.service.cancelPosition(req.user!.companyId, req.params.id)
        res.json(successResponse(result, POSITION_MESSAGES.CANCEL_SUCCESS))
    }
}

export default PositionController
