import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Company } from "./Company";
import { Operator } from "./Operator";
import { User } from "./User";

@Entity('sector')
export class Sector {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column('varchar', { length: 100 })
    name: string

    @Column('boolean', { default: true })
    isActive: boolean

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date

    @ManyToOne(() => Company, company => company.sectors)
    @JoinColumn({ name: 'companyId' })
    company: Company

    //relacinamento com operadores
    @OneToMany(() => Operator, operator => operator.sector)
    operators: Operator[]


    @OneToMany(()=>User, user =>user.sector)
    users:User[]
}
