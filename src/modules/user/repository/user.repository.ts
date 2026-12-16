import type { ListQuery } from '../../../shared/types/listPagination'
import { Repository } from "typeorm";
import { User } from "../../../shared/database/entities/User";
import { AppDataSource } from "../../../shared/database/data-source";
import { Company } from "../../../shared/database/entities/Company";
import { CreateUserType } from "../dto/schemas/create-user.schema";
import { MyJwtPayload } from "../../../shared/auth/types/auth.types";
import { userSafe } from "../dto/types/userSafe";
import { UserRole } from "../domain/role.enum";
import { UpdateUserType } from "../dto/schemas/update-user.schema";
import { Sector } from "../../../shared/database/entities/Sector";

class UserRepository {
    private userRepository: Repository<User>
    private companyRepository: Repository<Company>
    private sectorRepository: Repository<Sector>

    constructor() {
        this.userRepository = AppDataSource.getRepository(User)
        this.companyRepository = AppDataSource.getRepository(Company)
        this.sectorRepository = AppDataSource.getRepository(Sector)
    }

    createUser = async (data: CreateUserType, payload: MyJwtPayload): Promise<userSafe> => {
        const company = await this.companyRepository.findOneBy({ id: payload.companyId })
        if (!company) {
            throw new Error('Company não encontrada')
        }

        const userData = this.userRepository.create({
            email: data.email,
            name: data.name,
            password: data.password,
            role: data.role,
            company,
            sector: data.sectorId ? { id: data.sectorId } : undefined
        })
        const savedUser = await this.userRepository.save(userData)
        return {
            id: savedUser.id,
            name: savedUser.name,
            email: savedUser.email
        }
    }

    emailExist = async (email: string): Promise<boolean> => {
        return this.userRepository.existsBy({ email })
    }

    existsActiveSector = (companyId: string, id: string): Promise<boolean> => {
        return this.sectorRepository
            .existsBy(
                { id, company: { id: companyId }, isActive: true }
            )
    }

    findById = (companyId: string, id: string): Promise<User | null> => {
        return this.userRepository.findOne({
            select: { id: true, role: true, isActive: true, sector: { id: true } },
            where: { id, company: { id: companyId } },
            relations: { sector: true }
        })
    }

    updateUser = (companyId: string, id: string, role: UserRole, data: UpdateUserType) => {
        const { name, email, password, sectorId } = data
        return this.userRepository.update(
            {
                id,
                company: { id: companyId },
                role,
                isActive: true
            },
            {
                name,
                email,
                password,
                role: data.role,
                sector: sectorId ? { id: sectorId } : undefined
            }
        )
    }

    cancelUser = (companyId: string, id: string, role: UserRole) => {
        return this.userRepository.update(
            {
                id, company: { id: companyId },
                role, isActive: true
            },
            { isActive: false }
        )
    }

    getUser = async (companyId: string, { page, limit }: ListQuery = {}) => {
        return this.userRepository.findAndCount({
            skip: page && limit ? (page - 1) * limit : undefined,
            take: limit,
            order: { createdAt: 'ASC', id: 'ASC' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
                sector: {
                    id: true,
                    name: true
                },
                position:
                {
                    id: true,
                    name: true
                }
            },
            relations: { sector: true, position: true },
            where: {
                company: {
                    id: companyId
                },
                isActive: true
            }
        })
    }

}

export default UserRepository
