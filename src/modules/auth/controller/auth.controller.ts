import { Request, Response } from 'express'
import { successResponse } from '../../../shared/responses/success'
import { authMessages } from '../constants/auth.messages'
import AuthService from '../service/auth.service'
import { LoginResponse } from '../dto/types/login.response'

class AuthController {
    constructor(private authService: AuthService) { }

    login = async (req: Request, res: Response) => {
        const result: LoginResponse = await this.authService.login(req.body)
        res.json(successResponse(result, authMessages.login.success))
    }
}

export default AuthController
