import { LoginUserType } from '../dto/schemas/login-user.schema'
import LoginService from './login.service'

class AuthService {
    constructor(private loginService: LoginService) { }

    async login(data: LoginUserType) {
        return this.loginService.execute(data)
    }
}

export default AuthService
