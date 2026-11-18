import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Company } from './Company'
import { Location } from './Location'

@Entity('area')
export class Area {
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

    @ManyToOne(() => Company, company => company.areas, { nullable: false })
    @JoinColumn({ name: 'companyId' })
    company: Company

    @OneToMany(() => Location, location => location.area)
    locations: Location[]
}
