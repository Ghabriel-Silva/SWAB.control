import { CreatePositionType } from '../dto/schemas/create.position'
import { UpdatePositionType } from '../dto/schemas/update.position'
import { GetPositionType } from '../dto/schemas/get.position'
import { CreatePosition } from './create.position.service'
import GetPosition from './get.position.service'
import UpdatePosition from './update.position.service'
import CancelPosition from './cancel.position.service'

class PositionService {
    constructor(
        private getService: GetPosition,
        private createService: CreatePosition,
        private updateService: UpdatePosition,
        private cancelService: CancelPosition
    ) { }

    getPositions = (companyId: string, query: GetPositionType) => {
        return this.getService.execute(companyId, query)
    }

    createPosition = (companyId: string, data: CreatePositionType) => {
        return this.createService.execute(companyId, data)
    }

    updatePosition = (companyId: string, data: UpdatePositionType, id: string) => {
        return this.updateService.execute(companyId, data, id)
    }

    cancelPosition = (companyId: string, id: string) => {
        return this.cancelService.execute(companyId, id)
    }
}

export default PositionService
