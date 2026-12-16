import { paginationSchema } from '../../shared/types/listPagination'
import { Router } from "express";
import UserRepository from "./repository/user.repository";
import authenticateMiddleware from "../../shared/http/middlewares/authenticateMiddleware";
import authorizeRoles from "../../shared/http/middlewares/authorizeRoles";
import { UserRole } from "./domain/role.enum";
import { asyncHandler } from "../../shared/http/asyncHandler";
import UserController from "./controller/user.controller";
import UserService from "./service/user.service";
import CreateUser from "./service/create.user.service";
import GetUser from "./service/get.user.service";
import validateData from "../../shared/http/middlewares/validateData";
import { createUserSchema } from "./dto/schemas/create-user.schema";
import UpdateUser from "./service/update.user.service";
import CancelUser from "./service/cancel.user.service";
import { updateUserSchema, userIdParamsSchema } from "./dto/schemas/update-user.schema";

const userRoutes = Router()

const userRepository = new UserRepository()
const createUser = new CreateUser(userRepository)
const getUser = new GetUser(userRepository)
const userService = new UserService(
    createUser,
    getUser,
    new UpdateUser(userRepository),
    new CancelUser(userRepository)
)
const userController = new UserController(userService)

userRoutes.post('/',
    authenticateMiddleware,
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(createUserSchema, 'body'),
    asyncHandler(userController.createUser)
)

userRoutes.get('/',
    authenticateMiddleware,
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(paginationSchema, 'query'),
    asyncHandler(userController.getUser)
)

userRoutes.patch('/:id',
    authenticateMiddleware,
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(userIdParamsSchema, 'params'),
    validateData(updateUserSchema, 'body'),
    asyncHandler(userController.updateUser)
)

userRoutes.patch('/:id/cancel',
    authenticateMiddleware,
    authorizeRoles(UserRole.ADMIN, UserRole.OWNER),
    validateData(userIdParamsSchema, 'params'),
    asyncHandler(userController.cancelUser)
)

export default userRoutes
