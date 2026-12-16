import PositionRepository from "../position/repository/position.repository";
import SectorRepository from "../sector/repository/sector.repository";
import { Router } from "express";
import authenticateMiddleware from "../../shared/http/middlewares/authenticateMiddleware";
import authorizeRoles from "../../shared/http/middlewares/authorizeRoles";
import { UserRole } from "../user/domain/role.enum";
import { asyncHandler } from "../../shared/http/asyncHandler";
import OperatorController from "./controller/operator.controller";
import OperatorService from "./service/operator.service";
import GetOperator from "./service/get.operator.service";
import OperatorRepository from "./repository/operator.repository";
import { CreateOperator } from "./service/create.operator.service";
import validateData from "../../shared/http/middlewares/validateData";
import { CreateOperatorSchema } from "./dto/schemas/create.operator";
import UpdateOperator from "./service/update.operator.service";
import { swabIdParamsSchema } from "../swab/dto/schemas/swab.params.schema";
import { UpdateOperatorSchema } from "./dto/schemas/update.operator";
import { GetOperatorSchema } from "./dto/schemas/get.operator";


const operatorRoutes = Router()

const operatorRepository = new OperatorRepository()
const positionRepository = new PositionRepository()
const sectorRepository = new SectorRepository()
const operatorGetService = new GetOperator(operatorRepository)
const operatorCreateService = new CreateOperator(
    operatorRepository,
    positionRepository,
    sectorRepository
)
const operatorUpdateService = new UpdateOperator(
    operatorRepository,
    positionRepository,
    sectorRepository
)
const operatorService = new OperatorService(
    operatorGetService,
    operatorCreateService,
    operatorUpdateService

)


const operatorController = new OperatorController(operatorService)

//Busca operador com base em filtros
operatorRoutes.get('/',
    authenticateMiddleware,
    validateData(GetOperatorSchema, 'query'),
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER, UserRole.LAB, UserRole.PRODUCTION),
    asyncHandler(operatorController.getOperator)
)

//Cria Operadores 
operatorRoutes.post('/',
    authenticateMiddleware,
    validateData(CreateOperatorSchema, 'body'),
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    asyncHandler(operatorController.createOperator)
)

//edita operadores
operatorRoutes.patch('/:id',
    authenticateMiddleware,
    validateData(swabIdParamsSchema, 'params'),
    validateData(UpdateOperatorSchema, 'body'),
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    asyncHandler(operatorController.updateOperator)
)

export default operatorRoutes