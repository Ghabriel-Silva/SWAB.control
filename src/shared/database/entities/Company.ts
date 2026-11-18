import { Column, CreateDateColumn, Entity, JoinColumn, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { Sector } from "./Sector";
import { OperatorPosition } from "./OperatorPosition";
import { Operator } from "./Operator";
import { Location } from "./Location";
import { Swab } from "./Swab";
import { Area } from "./Area";
@Entity('company')
export class Company {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column('varchar', { length: 50 })
    name: string

    @Column('varchar', { unique: true })
    slug: string

    @Column('varchar', { length: 100 })
    address: string

    @Column('boolean', { default: true })
    isActive: boolean

    @Column('int', { nullable: true })
    defaultAtpLimit: number

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date

    //relações
    @OneToMany(() => Swab, swab => swab.company)
    swabs: Swab[]

    @OneToMany(() => User, user => user.company)
    users: User[]

    @OneToMany(() => Sector, sector => sector.company)
    sectors: Sector[]

    @OneToMany(() => OperatorPosition, operatorPosition => operatorPosition.company)
    operatorsPosition: OperatorPosition[]

    //relation Operator
    @OneToMany(() => Operator, operator => operator.company)
    operators: Operator[]

    @OneToMany(() => Location, location => location.company)
    locations: Location[]

    @OneToMany(() => Area, area => area.company)
    areas: Area[]
}
