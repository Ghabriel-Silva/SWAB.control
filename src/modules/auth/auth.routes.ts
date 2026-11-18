import { Router } from 'express'
import { asyncHandler } from '../../shared/http/asyncHandler'
import AuthController from './controller/auth.controller'
import AuthService from './service/auth.service'
import LoginService from './service/login.service'
import TokenService from './service/token.service'
import validateData from '../../shared/http/middlewares/validateData'
import { loginUserSchema } from './dto/schemas/login-user.schema'
import AuthRepository from './repositories/auth.repository'

const authRoutes = Router()
const tokenService = new TokenService()
const authRepository = new AuthRepository()
const loginService = new LoginService(tokenService, authRepository)
const authService = new AuthService(loginService)
const authController = new AuthController(authService)

authRoutes.post('/login',
    validateData(loginUserSchema, 'body'),
    asyncHandler(authController.login)
)

export default authRoutes
