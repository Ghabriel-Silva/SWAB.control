const { test } = require('node:test')
const assert = require('node:assert/strict')
const CreateUser = require('../src/modules/user/service/create.user.service').default
const { createUserSchema } = require('../src/modules/user/dto/schemas/create-user.schema')
const { AppDataSource } = require('../src/shared/database/data-source')
const { User } = require('../src/shared/database/entities/User')
const { Sector } = require('../src/shared/database/entities/Sector')
const UserRepository = require('../src/modules/user/repository/user.repository').default
const base = { name: 'User', email: 'user@example.com', password: '123456' }
const sectorId = '650cd21e-458d-4aa5-9cb2-92dd87b7931a'

for (const role of ['LAB', 'PRODUCTION']) {
    test(`${role}: sector is required in schema and service`, async () => {
        const data = { ...base, role, sectorId }
        const service = new CreateUser({}, 4)
        const incomplete = { ...data, sectorId: undefined }
        await assert.rejects(createUserSchema.validate(incomplete))
        await assert.rejects(service.execute(incomplete, { role: 'ADMIN' }), error => error.statusCode === 400)
        await assert.rejects(createUserSchema.validate({ ...data, sectorId: 'invalid' }))
        assert.deepEqual(await createUserSchema.validate({ ...data, positionId: 'ignored' }), data)
    })
}

test('ADMIN can be created without sector or position', async () => {
    const data = await createUserSchema.validate({ ...base, role: 'ADMIN' })
    const repository = { emailExist: async () => false, createUser: async data => ({ id: 'admin-a', name: data.name, email: data.email }) }
    assert.equal((await new CreateUser(repository, 4).execute(data, { role: 'OWNER' })).id, 'admin-a')
})

test('inactive, foreign-company or missing sectors are rejected before save', async () => {
    let saved = false
    const repository = {
        existsActiveSector: async (companyId, id) => {
            assert.equal(companyId, 'company-a')
            assert.equal(id, sectorId)
            return false
        },
        createUser: async () => { saved = true }
    }
    await assert.rejects(new CreateUser(repository, 4).execute({ ...base, role: 'LAB', sectorId }, { role: 'ADMIN', companyId: 'company-a' }), error => error.statusCode === 404)
    assert.equal(saved, false)
})

test('repository filters assignments by company and active status and selects safe user fields', async () => {
    const original = AppDataSource.getRepository
    let repository
    let options
    const fakeAssignment = { existsBy: async where => {
        assert.equal(where.company.id, 'company-a')
        assert.equal(where.isActive, true)
        return false
    } }
    try {
        AppDataSource.getRepository = target => {
            if (target === Sector) return fakeAssignment
            if (target === User) return { findAndCount: async query => { options = query; return [[], 0] } }
            return {}
        }
        repository = new UserRepository()
    } finally {
        AppDataSource.getRepository = original
    }
    assert.equal(await repository.existsActiveSector('company-a', sectorId), false)
    assert.deepEqual(await repository.getUser('company-a'), [[], 0])
    assert.deepEqual(options.relations, { sector: true, position: true })
    assert.equal(options.select.password, undefined)
    assert.equal(options.select.position.name, true)
    assert.equal(options.where.company.id, 'company-a')
})

test('User position relationship is registered and nullable for existing users', async () => {
    await AppDataSource.buildMetadatas()
    const relation = AppDataSource.getMetadata(User).findRelationWithPropertyPath('position')
    assert.equal(relation.isNullable, true)
    assert.equal(relation.joinColumns[0].databaseName, 'positionId')
    assert.equal(relation.inverseRelation.propertyName, 'users')
})
