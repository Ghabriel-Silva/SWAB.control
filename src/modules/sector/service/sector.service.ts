import { CreateSectorType } from '../dto/schemas/create.sector'
import { UpdateSectorType } from '../dto/schemas/update.sector'
import { GetSectorType } from '../dto/schemas/get.sector'
import { CreateSector } from './create.sector.service'
import GetSector from './get.sector.service'
import UpdateSector from './update.sector.service'
import CancelSector from './cancel.sector.service'

class SectorService {
    constructor(
        private getService: GetSector,
        private createService: CreateSector,
        private updateService: UpdateSector,
        private cancelService: CancelSector
    ) { }

    getSectors = (companyId: string, query: GetSectorType) => {
        return this.getService.execute(companyId, query)
    }

    createSector = (companyId: string, data: CreateSectorType) => {
        return this.createService.execute(companyId, data)
    }

    updateSector = (companyId: string, data: UpdateSectorType, id: string) => {
        return this.updateService.execute(companyId, data, id)
    }

    cancelSector = (companyId: string, id: string) => {
        return this.cancelService.execute(companyId, id)
    }
}

export default SectorService
