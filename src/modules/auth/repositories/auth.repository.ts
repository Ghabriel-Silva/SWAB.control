import { Repository } from 'typeorm'
import { User } from '../../../shared/database/entities/User'
import { AppDataSource } from '../../../shared/database/data-source'

class AuthRepository {
    private userRepository: Repository<User>

    constructor() {
        this.userRepository = AppDataSource.getRepository(User)
    }

    findActiveSessionUser = (id: string, companyId: string): Promise<User | null> => {
        return this.userRepository.findOne({
            select: { id: true, name: true, email: true, role: true, isActive: true },
            where: { id, company: { id: companyId }, isActive: true }
        })
    }

    login = async (email: string): Promise<User | null> => {
        return this.userRepository.findOne({
            where: { email },
            relations: ['company']
        })
    }
}

export default AuthRepository
