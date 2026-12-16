import { Router } from 'express'
import authenticateMiddleware from '../../shared/http/middlewares/authenticateMiddleware'
import authorizeRoles from '../../shared/http/middlewares/authorizeRoles'
import validateData from '../../shared/http/middlewares/validateData'
import { asyncHandler } from '../../shared/http/asyncHandler'
import { UserRole } from '../user/domain/role.enum'
import PositionRepository from './repository/position.repository'
import PositionController from './controller/position.controller'
import PositionService from './service/position.service'
import GetPosition from './service/get.position.service'
import { CreatePosition } from './service/create.position.service'
import UpdatePosition from './service/update.position.service'
import CancelPosition from './service/cancel.position.service'
import { GetPositionSchema } from './dto/schemas/get.position'
import { CreatePositionSchema } from './dto/schemas/create.position'
import { UpdatePositionSchema } from './dto/schemas/update.position'
import { positionIdParamsSchema } from './dto/schemas/position.params.schema'

const positionRoutes = Router()
const repository = new PositionRepository()
const service = new PositionService(
    new GetPosition(repository),
    new CreatePosition(repository),
    new UpdatePosition(repository),
    new CancelPosition(repository)
)
const controller = new PositionController(service)

positionRoutes.use(authenticateMiddleware)

positionRoutes.get('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER, UserRole.LAB, UserRole.PRODUCTION),
    validateData(GetPositionSchema, 'query'),
    asyncHandler(controller.getPositions)
)

positionRoutes.post('/',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(CreatePositionSchema, 'body'),
    asyncHandler(controller.createPosition)
)

positionRoutes.patch('/:id',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(positionIdParamsSchema, 'params'),
    validateData(UpdatePositionSchema, 'body'),
    asyncHandler(controller.updatePosition)
)

positionRoutes.patch('/:id/cancel',
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(positionIdParamsSchema, 'params'),
    asyncHandler(controller.cancelPosition)
)

export default positionRoutes
