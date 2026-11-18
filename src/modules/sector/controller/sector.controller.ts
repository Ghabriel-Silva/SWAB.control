import { Request, Response } from 'express'
import { successResponse } from '../../../shared/responses/success'
import { Params } from '../../../shared/types/params.type'
import SectorService from '../service/sector.service'
import { GetSectorType } from '../dto/schemas/get.sector'
import { CreateSectorType } from '../dto/schemas/create.sector'
import { UpdateSectorType } from '../dto/schemas/update.sector'
import { SECTOR_MESSAGES } from '../constants.ts/sector.messages'

class SectorController {
    constructor(private service: SectorService) { }

    getSectors = async (req: Request, res: Response) => {
        const query = req.query as unknown as GetSectorType
        const result = await this.service.getSectors(req.user!.companyId, query)
        res.json(
            successResponse(
                result.data,
                result.data.length ? SECTOR_MESSAGES.GET_SUCCESS : SECTOR_MESSAGES.GET_EMPTY,
                result.meta
            )
        )
    }

    createSector = async (req: Request, res: Response) => {
        const result = await this.service.createSector(
            req.user!.companyId,
            req.body as CreateSectorType
        )
        res.status(201).json(
            successResponse(result, SECTOR_MESSAGES.CREATE_SUCCESS)
        )
    }

    updateSector = async (req: Request<Params>, res: Response) => {
        const result = await this.service.updateSector(
            req.user!.companyId,
            req.body as UpdateSectorType,
            req.params.id
        )
        res.json(successResponse(result, SECTOR_MESSAGES.UPDATE_SUCCESS))
    }

    cancelSector = async (req: Request<Params>, res: Response) => {
        const result = await this.service.cancelSector(req.user!.companyId, req.params.id)
        res.json(successResponse(result, SECTOR_MESSAGES.CANCEL_SUCCESS))
    }
}

export default SectorController
