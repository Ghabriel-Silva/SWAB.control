import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { Operator } from "./Operator";
import { Company } from "./Company";
import { User } from "./User";

@Entity('operator_position')
@Unique('UQ_operator_position_company_name', ['company', 'name'])
export class OperatorPosition {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column()
    name: string

    @Column('boolean', { default: true })
    isActive: boolean

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date

    @OneToMany(() => Operator, operator => operator.position)
    operators: Operator[]

    @OneToMany(() => User, user => user.position)
    users: User[]

    @ManyToOne(() => Company, company => company.operatorsPosition)
    @JoinColumn({ name: 'companyId' })
    company: Company
}
