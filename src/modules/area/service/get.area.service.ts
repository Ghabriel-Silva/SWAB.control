import { Area } from '../../../shared/database/entities/Area'
import AreaRepository from '../repository/area.repository'

class GetArea {
    constructor(private repository: AreaRepository) { }

    execute = (companyId: string): Promise<Area[]> => {
        return this.repository.getAreas(companyId)
    }
}

export default GetArea
