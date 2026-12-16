import { CreateAreaType } from '../dto/schemas/create.area'
import { UpdateAreaType } from '../dto/schemas/update.area'
import { CreateArea } from './create.area.service'
import GetArea from './get.area.service'
import { GetAreaType } from '../dto/schemas/get.area'
import UpdateArea from './update.area.service'
import CancelArea from './cancel.area.service'

class AreaService {
    constructor(
        private getService: GetArea,
        private createService: CreateArea,
        private updateService: UpdateArea,
        private cancelService: CancelArea
    ) { }

    getAreas = (companyId: string, query: GetAreaType) => {
        return this.getService.execute(companyId, query)
    }

    createArea = (companyId: string, data: CreateAreaType) => {
        return this.createService.execute(companyId, data)
    }

    updateArea = (companyId: string, data: UpdateAreaType, id: string) => {
        return this.updateService.execute(companyId, data, id)
    }

    cancelArea = (companyId: string, id: string) => {
        return this.cancelService.execute(companyId, id)
    }
}

export default AreaService
