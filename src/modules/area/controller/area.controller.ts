import { Request, Response } from 'express'
import { successResponse } from '../../../shared/responses/success'
import { Params } from '../../../shared/types/params.type'
import AreaService from '../service/area.service'
import { GetAreaType } from '../dto/schemas/get.area'
import { CreateAreaType } from '../dto/schemas/create.area'
import { UpdateAreaType } from '../dto/schemas/update.area'
import { AREA_MESSAGES } from '../constants.ts/area.messages'

class AreaController {
    constructor(private service: AreaService) { }

    getAreas = async (req: Request, res: Response) => {
        const query = req.query as unknown as GetAreaType
        const result = await this.service.getAreas(req.user!.companyId, query)
        res.json(
            successResponse(
                result.data,
                result.data.length ? AREA_MESSAGES.GET_SUCCESS : AREA_MESSAGES.GET_EMPTY,
                result.meta
            )
        )
    }

    createArea = async (req: Request, res: Response) => {
        const result = await this.service.createArea(
            req.user!.companyId,
            req.body as CreateAreaType
        )
        res.status(201).json(
            successResponse(result, AREA_MESSAGES.CREATE_SUCCESS)
        )
    }

    updateArea = async (req: Request<Params>, res: Response) => {
        const result = await this.service.updateArea(
            req.user!.companyId,
            req.body as UpdateAreaType,
            req.params.id
        )
        res.json(successResponse(result, AREA_MESSAGES.UPDATE_SUCCESS))
    }

    cancelArea = async (req: Request<Params>, res: Response) => {
        const result = await this.service.cancelArea(req.user!.companyId, req.params.id)
        res.json(successResponse(result, AREA_MESSAGES.CANCEL_SUCCESS))
    }
}

export default AreaController
