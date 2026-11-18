import { Request, Response } from "express";
import { successResponse } from "../../../shared/responses/success";
import SwabService from "../service/swab.service";
import { MyJwtPayload } from "../../../shared/auth/types/auth.types";
import { SWAB_MESSAGES } from "../constants/swab.messages";
import { UpdateSwabType } from "../dto/schemas/update.swab.schema";
import { CancelResponse } from "../dto/types/cancel/cancelResponse";
import { FilterSwabsQueryType } from "../dto/schemas/filter.swabs.query.schema";
import { SwabCheckResult } from "../domain/swabResult.enum";
import { Params } from "../../../shared/types/params.type";

class SwabController {
    constructor(private swabService: SwabService) { }

    create = async (req: Request, res: Response) => {
        const payloud = req.user as MyJwtPayload
        const response = await this.swabService.create(req.body, payloud)

        return res.status(200).json(
            successResponse(
                response,
                !response.swabsCreate.length
                    ? SWAB_MESSAGES.CREATE.NO_SWABS_CREATED
                    : SWAB_MESSAGES.CREATE.SUCCESS
            )
        )
    }
    update = async (req: Request<Params>, res: Response) => {
        const { id } = req.params
        const payload: MyJwtPayload = req.user as MyJwtPayload
        const data: UpdateSwabType = req.body

        const result = await this.swabService.update(id, payload, data)

        const resultSwab: string =
            data.result === SwabCheckResult.APPROVED ? "Finalizado" : "Atualizado"
        return res.status(200).json(
            successResponse(
                result,
                SWAB_MESSAGES.UPDATE.SUCCESS(result.internalCode, resultSwab)
            )
        )
    }

    cancelSwab = async (req: Request<Params>, res: Response) => {
        const { id } = req.params
        const payload: MyJwtPayload = req.user as MyJwtPayload
        const data = req.body

        const resul: CancelResponse = await this.swabService.cancelSwab(id, payload, data)
        res.status(200).json(
            successResponse(
                resul,
                SWAB_MESSAGES.DELETE.SUCCESS(resul.swabLote)
            )
        )
    }

    filterSwabs = async (req: Request, res: Response) => {
        const queryList: FilterSwabsQueryType = req.query
        const payload: MyJwtPayload = req.user as MyJwtPayload
        const result = await this.swabService.filterSwabs(payload, queryList)

        return res.status(200).json(
            successResponse(
                result.data,
                result.data.length ?
                    SWAB_MESSAGES.QUERY.FILTER_SUCCESS :
                    SWAB_MESSAGES.QUERY.FILTER_EMPTY,
                result.meta
            )
        )
    }
}

export default SwabController