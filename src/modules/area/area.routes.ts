import { Router } from 'express'
import authenticateMiddleware from '../../shared/http/middlewares/authenticateMiddleware'
import authorizeRoles from '../../shared/http/middlewares/authorizeRoles'
import validateData from '../../shared/http/middlewares/validateData'
import { asyncHandler } from '../../shared/http/asyncHandler'
import { UserRole } from '../user/domain/role.enum'
import AreaRepository from './repository/area.repository'
import AreaController from './controller/area.controller'
import AreaService from './service/area.service'
import GetArea from './service/get.area.service'
import { GetAreaSchema } from './dto/schemas/get.area'
import { CreateArea } from './service/create.area.service'
import UpdateArea from './service/update.area.service'
import CancelArea from './service/cancel.area.service'
import { CreateAreaSchema } from './dto/schemas/create.area'
import { UpdateAreaSchema } from './dto/schemas/update.area'
import { areaIdParamsSchema } from './dto/schemas/area.params.schema'

const areaRoutes = Router()
const repository = new AreaRepository()
const service = new AreaService(
    new GetArea(repository),
    new CreateArea(repository),
    new UpdateArea(repository),
    new CancelArea(repository)
)
const controller = new AreaController(service)

areaRoutes.use(authenticateMiddleware)

areaRoutes.get('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER, UserRole.LAB, UserRole.PRODUCTION),
    validateData(GetAreaSchema, 'query'),
    asyncHandler(controller.getAreas)
)

areaRoutes.post('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(CreateAreaSchema, 'body'),
    asyncHandler(controller.createArea)
)

areaRoutes.patch('/:id',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(areaIdParamsSchema, 'params'),
    validateData(UpdateAreaSchema, 'body'),
    asyncHandler(controller.updateArea)
)

areaRoutes.patch('/:id/cancel',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(areaIdParamsSchema, 'params'),
    asyncHandler(controller.cancelArea)
)

export default areaRoutes
