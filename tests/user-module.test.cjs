const { test } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const { AppDataSource } = require('../src/shared/database/data-source')
const { User } = require('../src/shared/database/entities/User')
const UserRepository = require('../src/modules/user/repository/user.repository').default
const CreateUser = require('../src/modules/user/service/create.user.service').default
const UserService = require('../src/modules/user/service/user.service').default
const UserController = require('../src/modules/user/controller/user.controller').default
const LoginService = require('../src/modules/auth/service/login.service').default
const AuthService = require('../src/modules/auth/service/auth.service').default

test('POST /user flow hashes password and returns 201 with safe data', async () => {
    const safeUser = { id: 'user-a', name: 'Maria', email: 'maria@example.com' }
    const repository = {
        emailExist: async () => false,
        existsActiveSector: async () => true,
        createUser: async (data, payload) => {
            assert.equal(payload.companyId, 'company-a')
            assert.equal(await bcrypt.compare('senha123', data.password), true)
            return safeUser
        }
    }
    const controller = new UserController(new UserService(new CreateUser(repository, 4), {}))
    let status
    let response
    const res = {
        status: code => { status = code; return res },
        json: body => { response = body }
    }
    await controller.createUser({
        body: { ...safeUser, password: 'senha123', role: 'PRODUCTION', sectorId: 'sector-a' },
        user: { role: 'ADMIN', companyId: 'company-a' }
    }, res)
    assert.equal(status, 201)
    assert.equal(response.success, true)
    assert.deepEqual(response.data, safeUser)
    assert.equal('password' in response.data, false)
})

test('user creation still rejects duplicate email and LAB without sector', async () => {
    const service = new CreateUser({ emailExist: async () => true, existsActiveSector: async () => true }, 4)
    const data = { name: 'Maria', email: 'maria@example.com', password: 'senha123', role: 'PRODUCTION', sectorId: 'sector-a' }
    const payload = { role: 'ADMIN', companyId: 'company-a' }
    await assert.rejects(service.execute(data, payload), error => error.statusCode === 409)
    await assert.rejects(service.execute({ ...data, role: 'LAB', sectorId: undefined }, payload), error => error.statusCode === 400)
})

test('user repository creates in token company and excludes password from response', async () => {
    let saved
    const original = AppDataSource.getRepository
    const fakeUser = {
        create: data => data,
        save: async data => { saved = data; return { id: 'user-a', ...data } },
        existsBy: async criteria => { assert.deepEqual(criteria, { email: 'maria@example.com' }); return true }
    }
    const fakeCompany = {
        findOneBy: async criteria => { assert.deepEqual(criteria, { id: 'company-a' }); return { id: 'company-a' } }
    }
    let repository
    try {
        AppDataSource.getRepository = target => target === User ? fakeUser : fakeCompany
        repository = new UserRepository()
    } finally {
        AppDataSource.getRepository = original
    }
    const result = await repository.createUser({
        name: 'Maria', email: 'maria@example.com', password: 'hashed', role: 'PRODUCTION', sectorId: 'sector-a'
    }, { companyId: 'company-a' })
    assert.equal(saved.company.id, 'company-a')
    assert.equal(saved.password, 'hashed')
    assert.deepEqual(saved.sector, { id: 'sector-a' })
    assert.equal(saved.position, undefined)
    assert.deepEqual(result, { id: 'user-a', name: 'Maria', email: 'maria@example.com' })
    assert.equal(await repository.emailExist('maria@example.com'), true)
})

test('routes expose POST /user and POST /auth/login without /auth/register', () => {
    const userRoutes = require('../src/modules/user/user.routes').default
    const authRoutes = require('../src/modules/auth/auth.routes').default
    const postPaths = router => router.stack.filter(layer => layer.route?.methods.post).map(layer => layer.route.path)
    assert.deepEqual(postPaths(userRoutes), ['/'])
    assert.deepEqual(postPaths(authRoutes), ['/login'])
    assert.deepEqual(userRoutes.stack.filter(layer => layer.route?.methods.patch).map(layer => layer.route.path), ['/:id', '/:id/cancel'])
})

test('auth login still validates password and generates token', async () => {
    const user = {
        id: 'user-a', name: 'Maria', email: 'maria@example.com',
        password: await bcrypt.hash('senha123', 4), role: 'PRODUCTION',
        isActive: true, company: { id: 'company-a' }
    }
    const tokens = { generateToken: payload => { assert.equal(payload.companyId, 'company-a'); return 'test-token' } }
    const service = new AuthService(new LoginService(tokens, { login: async () => user }))
    assert.deepEqual(await service.login({ email: user.email, password: 'senha123' }), {
        user: 'PRODUCTION', userName: 'Maria', token: 'test-token'
    })
    await assert.rejects(service.login({ email: user.email, password: 'wrong' }), error => error.statusCode === 401)
})

test('PATCH update validates fields, checks the current and new profiles, and hashes the password', async () => {
    const UpdateUser = require('../src/modules/user/service/update.user.service').default
    const { updateUserSchema } = require('../src/modules/user/dto/schemas/update-user.schema')
    const actor = { companyId: 'company-a', role: 'ADMIN' }
    const user = { isActive: true, role: 'LAB' }
    let writes = 0
    const repository = {
        findById: async (companyId, id) => {
            assert.equal(companyId, actor.companyId)
            assert.equal(id, 'user-a')
            return user
        },
        updateUser: async (companyId, id, currentRole, changes) => {
            writes++
            assert.equal(companyId, actor.companyId)
            assert.equal(id, 'user-a')
            assert.equal(currentRole, 'LAB')
            assert.equal(changes.name, 'Maria')
            assert.equal(await bcrypt.compare('senha123', changes.password), true)
            assert.equal(changes.positionId, undefined)
            return { affected: 1 }
        }
    }
    const service = new UpdateUser(repository, 4)
    await assert.rejects(updateUserSchema.validate({ positionId: 'ignored' }))
    await assert.rejects(service.execute('user-a', { role: 'ADMIN' }, actor), error => error.statusCode === 403)
    await assert.rejects(service.execute('user-a', { role: 'PRODUCTION' }, actor), error => error.statusCode === 400)
    const data = await updateUserSchema.validate({ name: ' Maria ', password: 'senha123', positionId: 'ignored' })
    assert.equal(await service.execute('user-a', data, actor), true)
    user.role = 'ADMIN'
    await assert.rejects(service.execute('user-a', data, actor), error => error.statusCode === 403)
    assert.equal(writes, 1)
})

test('PATCH cancel is scoped, respects role hierarchy and blocks subsequent login', async () => {
    const CancelUser = require('../src/modules/user/service/cancel.user.service').default
    const actor = { companyId: 'company-a', role: 'ADMIN' }
    const user = { isActive: true, role: 'LAB', password: await bcrypt.hash('senha123', 4) }
    let writes = 0
    const service = new CancelUser({
        findById: async (companyId, id) => companyId === actor.companyId && id === 'user-a' ? user : null,
        cancelUser: async (companyId, id, role) => {
            assert.deepEqual([companyId, id, role], ['company-a', 'user-a', 'LAB'])
            writes++
            user.isActive = false
            return { affected: 1 }
        }
    })
    await assert.rejects(service.execute('other-user', actor), error => error.statusCode === 404)
    user.role = 'ADMIN'
    await assert.rejects(service.execute('user-a', actor), error => error.statusCode === 403)
    user.role = 'LAB'
    assert.equal(await service.execute('user-a', actor), true)
    assert.equal(await service.execute('user-a', actor), true)
    assert.equal(writes, 1)
    const login = new LoginService({}, { login: async () => user })
    await assert.rejects(login.execute({ email: 'user@example.com', password: 'senha123' }), error => error.statusCode === 400)
})
