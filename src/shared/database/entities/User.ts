import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserRole } from "../../../modules/user/domain/role.enum";
import { Company } from "./Company";
import { Sector } from "./Sector";
import { OperatorPosition } from "./OperatorPosition";

@Entity('user')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column('varchar', { length: 50 })
    name: string

    @Column('varchar', { unique: true, length: 50 })
    email: string

    @Column('varchar', { length: 100 })
    password: string


    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.LAB
    })
    role: UserRole

    @Column('boolean', { default:true})
    isActive: boolean

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date

    //N:1 foreign key
    @ManyToOne(() => Company, company => company.users)
    @JoinColumn({ name: 'companyId' })
    company: Company

    //relacionamento com setor caso o usuario seja LAB 
    @ManyToOne(()=>Sector,sector => sector.users, {nullable: true})
    @JoinColumn({ name: 'laboratoryId' })
    sector?:Sector

    @ManyToOne(() => OperatorPosition, position => position.users, { nullable: true })
    @JoinColumn({ name: 'positionId' })
    position?: OperatorPosition
}
