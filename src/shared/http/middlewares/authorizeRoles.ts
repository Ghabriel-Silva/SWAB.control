import { NextFunction, Request, Response } from "express";
import AppError from "../../errors/AppError";
import { UserRole } from "../../../modules/user/domain/role.enum";



const authorizeRoles = (...allowedRoles: UserRole[]) => { 
    return (req: Request, res: Response, next: NextFunction) => {
        const userRole = req.user?.role

        if (!userRole) {
            throw new AppError(403, "Acesso negado")
        }

        if(!allowedRoles.includes(userRole)){
            throw new AppError(403, "Sem permição")
        }
        next()
    }
};

export default authorizeRoles