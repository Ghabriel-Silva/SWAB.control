const { test } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const CreateUser = require('../src/modules/user/service/create.user.service').default
const { createUserSchema } = require('../src/modules/user/dto/schemas/create-user.schema')

const permissions = {
    OWNER: ['ADMIN', 'LAB', 'PRODUCTION'],
    ADMIN: ['LAB', 'PRODUCTION'],
    LAB: [],
    PRODUCTION: []
}

for (const creatorRole of Object.keys(permissions)) {
    for (const targetRole of Object.keys(permissions)) {
        test(`create user: ${creatorRole} creating ${targetRole}`, async () => {
            let reads = 0
            let writes = 0
            const repository = {
                emailExist: async () => { reads++; return false },
                existsActiveSector: async () => true,
                createUser: async (data, payload) => {
                    writes++
                    assert.equal(data.role, targetRole)
                    assert.equal(payload.companyId, 'company-a')
                    assert.notEqual(data.password, '123456')
                    assert.equal(await bcrypt.compare('123456', data.password), true)
                    return { id: 'user-a', name: data.name, email: data.email }
                }
            }
            const service = new CreateUser(repository, 4)
            const data = {
                name: 'User', email: 'user@example.com', password: '123456',
                role: targetRole, sectorId: 'sector-a'
            }
            const payload = { role: creatorRole, companyId: 'company-a' }
            if (permissions[creatorRole].includes(targetRole)) {
                assert.equal((await service.execute(data, payload)).id, 'user-a')
                assert.equal(writes, 1)
            } else {
                await assert.rejects(service.execute(data, payload), error => error.statusCode === 403)
                assert.equal(reads, 0)
                assert.equal(writes, 0)
            }
        })
    }
}

test('create user: schema accepts supported profiles and rejects OWNER', async () => {
    const data = { name: 'User', email: 'user@example.com', password: '123456', sectorId: '650cd21e-458d-4aa5-9cb2-92dd87b7931a' }
    for (const role of ['ADMIN', 'LAB', 'PRODUCTION']) {
        assert.equal((await createUserSchema.validate({ ...data, role })).role, role)
    }
    await assert.rejects(createUserSchema.validate({ ...data, role: 'OWNER' }))
})

test('create user: invalid creator or target profile is denied', async () => {
    const service = new CreateUser({}, 4)
    const data = { name: 'User', email: 'user@example.com', password: '123456', role: 'LAB' }
    await assert.rejects(service.execute(data, { role: 'INVALID' }), error => error.statusCode === 403)
    await assert.rejects(service.execute({ ...data, role: 'INVALID' }, { role: 'OWNER' }), error => error.statusCode === 403)
})
