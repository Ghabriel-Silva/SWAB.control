import { NextFunction, Request, Response } from "express";
import AppError from "../../errors/AppError";
import { MyJwtPayload } from "../../auth/types/auth.types";
import { authMessages } from "../../../modules/auth/constants/auth.messages";
import TokenService from "../../../modules/auth/service/token.service";
import AuthRepository from "../../../modules/auth/repositories/auth.repository";

const tokenService = new TokenService()

const authRepository = new AuthRepository()

const authenticateMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization

    let token: string | undefined

    if (req.cookies?.token) {
        token = req.cookies.token
    } else if (authHeader) {
        token = authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : authHeader
    }

    if (!token) {
        return next(new AppError(401, authMessages.token.tokenNotFound))
    }

    try {
        const payload: MyJwtPayload = tokenService.authenticateToken(token)
        if (!payload.id || !payload.companyId) {
            throw new AppError(401, authMessages.token.tokenInvalid)
        }

        const user = await authRepository.findActiveSessionUser(payload.id, payload.companyId)
        if (!user) {
            throw new AppError(401, authMessages.token.tokenInvalid)
        }

        req.user = {
            ...payload,
            userName: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        }
        next()
    } catch (error) {
        next(error)
    }
}

export default authenticateMiddleware