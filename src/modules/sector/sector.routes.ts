import { Router } from 'express'
import authenticateMiddleware from '../../shared/http/middlewares/authenticateMiddleware'
import authorizeRoles from '../../shared/http/middlewares/authorizeRoles'
import validateData from '../../shared/http/middlewares/validateData'
import { asyncHandler } from '../../shared/http/asyncHandler'
import { UserRole } from '../user/domain/role.enum'
import SectorRepository from './repository/sector.repository'
import SectorController from './controller/sector.controller'
import SectorService from './service/sector.service'
import GetSector from './service/get.sector.service'
import { CreateSector } from './service/create.sector.service'
import UpdateSector from './service/update.sector.service'
import CancelSector from './service/cancel.sector.service'
import { GetSectorSchema } from './dto/schemas/get.sector'
import { CreateSectorSchema } from './dto/schemas/create.sector'
import { UpdateSectorSchema } from './dto/schemas/update.sector'
import { sectorIdParamsSchema } from './dto/schemas/sector.params.schema'

const sectorRoutes = Router()
const repository = new SectorRepository()
const service = new SectorService(
    new GetSector(repository),
    new CreateSector(repository),
    new UpdateSector(repository),
    new CancelSector(repository)
)
const controller = new SectorController(service)

sectorRoutes.use(authenticateMiddleware)

sectorRoutes.get('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER, UserRole.LAB, UserRole.PRODUCTION),
    validateData(GetSectorSchema, 'query'),
    asyncHandler(controller.getSectors)
)

sectorRoutes.post('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(CreateSectorSchema, 'body'),
    asyncHandler(controller.createSector)
)

sectorRoutes.patch('/:id',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(sectorIdParamsSchema, 'params'),
    validateData(UpdateSectorSchema, 'body'),
    asyncHandler(controller.updateSector)
)

sectorRoutes.patch('/:id/cancel',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(sectorIdParamsSchema, 'params'),
    asyncHandler(controller.cancelSector)
)

export default sectorRoutes
