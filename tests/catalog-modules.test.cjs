const { test } = require('node:test')
const assert = require('node:assert/strict')
const { AppDataSource } = require('../src/shared/database/data-source')

for (const [moduleName, model, maxLength] of [['sector', 'Sector', 100], ['position', 'Position', 255]]) {
    const root = `../src/modules/${moduleName}`
    const { [`Create${model}Schema`]: createSchema } = require(`${root}/dto/schemas/create.${moduleName}`)
    const { [`Update${model}Schema`]: updateSchema } = require(`${root}/dto/schemas/update.${moduleName}`)
    const { [`Get${model}Schema`]: getSchema } = require(`${root}/dto/schemas/get.${moduleName}`)
    const { [`${moduleName}IdParamsSchema`]: paramsSchema } = require(`${root}/dto/schemas/${moduleName}.params.schema`)
    const { [`Create${model}`]: CreateService } = require(`${root}/service/create.${moduleName}.service`)
    const GetService = require(`${root}/service/get.${moduleName}.service`).default
    const UpdateService = require(`${root}/service/update.${moduleName}.service`).default
    const CancelService = require(`${root}/service/cancel.${moduleName}.service`).default
    const Repository = require(`${root}/repository/${moduleName}.repository`).default
    const status = code => error => error.statusCode === code

    test(`${moduleName}: Yup validates names, UUIDs and pagination`, async () => {
        assert.deepEqual(await createSchema.validate({ name: '  Teste  ' }), { name: 'Teste' })
        for (const schema of [createSchema, updateSchema]) {
            for (const data of [{}, { name: ' ' }, { name: 'x'.repeat(maxLength + 1) }]) {
                await assert.rejects(schema.validate(data))
            }
        }
        assert.deepEqual(await getSchema.validate({}), { page: 1, limit: 10 })
        assert.deepEqual(await getSchema.validate({ page: '2', limit: '5', isActive: 'false' }, { stripUnknown: true }), { page: 2, limit: 5 })
        for (const query of [{ page: 0 }, { page: 1.5 }, { limit: 101 }, { limit: -1 }, { page: 'abc' }]) {
            await assert.rejects(getSchema.validate(query))
        }
        await assert.rejects(paramsSchema.validate({ id: 'invalid' }))
    })

    test(`${moduleName}: list returns pagination and allows empty results`, async () => {
        const repository = {
            [`get${model}s`]: async (companyId, query) => {
                assert.equal(companyId, 'company-a')
                assert.deepEqual(query, { page: 2, limit: 5 })
                return { data: [], total: 11 }
            }
        }
        const result = await new GetService(repository).execute('company-a', { page: 2, limit: 5 })
        assert.deepEqual(result, { data: [], meta: { page: 2, limit: 5, total: 11, totalPages: 3 } })
    })

    test(`${moduleName}: create trims names and rejects duplicates`, async () => {
        const repository = {
            existName: async () => null,
            [`create${model}`]: async (companyId, data) => ({ id: 'id', companyId, ...data })
        }
        const service = new CreateService(repository)
        assert.deepEqual(await service.execute('company-a', { name: ' Teste ' }), {
            id: 'id', companyId: 'company-a', name: 'Teste'
        })
        repository.existName = async () => ({ id: 'other' })
        await assert.rejects(service.execute('company-a', { name: 'Teste' }), status(409))
    })

    test(`${moduleName}: missing records cannot be changed or cancelled`, async () => {
        const repository = { findById: async () => null }
        await assert.rejects(new UpdateService(repository).execute('company-a', { name: 'Teste' }, 'id'), status(404))
        await assert.rejects(new CancelService(repository).execute('company-a', 'id'), status(404))
    })

    test(`${moduleName}: update permits the same record name and rejects another record name`, async () => {
        let writes = 0
        const repository = {
            findById: async () => ({ id: 'id', name: 'Teste' }),
            existName: async () => ({ id: 'id' }),
            [`update${model}`]: async (companyId, id, data) => {
                assert.equal(companyId, 'company-a')
                assert.equal(id, 'id')
                assert.deepEqual(data, { name: 'Teste' })
                writes++
                return { affected: 1 }
            }
        }
        const service = new UpdateService(repository)
        assert.equal(await service.execute('company-a', { name: ' Teste ' }, 'id'), true)
        repository.existName = async () => ({ id: 'other' })
        await assert.rejects(service.execute('company-a', { name: 'Teste' }, 'id'), status(409))
        assert.equal(writes, 1)
    })

    test(`${moduleName}: cancellation preserves linked records and is idempotent`, async () => {
        let cancellations = 0
        const record = { id: 'id', isActive: true, operators: ['operator-id'], users: ['user-id'] }
        const repository = {
            findById: async () => record,
            [`cancel${model}`]: async (companyId, id) => {
                assert.equal(companyId, 'company-a')
                assert.equal(id, 'id')
                cancellations++
                record.isActive = false
                return { affected: 1 }
            }
        }
        const service = new CancelService(repository)
        assert.equal(await service.execute('company-a', 'id'), true)
        assert.equal(await service.execute('company-a', 'id'), true)
        assert.equal(cancellations, 1)
        assert.deepEqual(record.operators, ['operator-id'])
        assert.deepEqual(record.users, ['user-id'])
    })

    test(`${moduleName}: repository scopes reads and writes to the authenticated company`, async () => {
        const calls = []
        const fake = {
            exists: async options => { calls.push(options); return true },
            findAndCount: async options => { calls.push(options); return [[], 0] },
            findOneBy: async options => { calls.push(options); return null },
            update: async (where, data) => { calls.push({ where, data }); return { affected: 1 } }
        }
        const original = AppDataSource.getRepository
        let repository
        try {
            AppDataSource.getRepository = () => fake
            repository = new Repository()
        } finally {
            AppDataSource.getRepository = original
        }
        await repository[`get${model}s`]('company-a', { page: 3, limit: 5 })
        assert.equal(calls[0].skip, 10)
        assert.equal(calls[0].take, 5)
        await repository.findById('company-a', 'id')
        await repository[`update${model}`]('company-a', 'id', { name: 'Teste' })
        await repository[`cancel${model}`]('company-a', 'id')
        assert.equal(calls[0].where.company.id, 'company-a')
        assert.equal(calls[1].company.id, 'company-a')
        for (const call of calls.slice(2)) assert.equal(call.where.company.id, 'company-a')
        assert.deepEqual(calls[3].data, { isActive: false })
        assert.equal(calls[0].where.isActive, true)
        await repository.existName('company-a', 'Teste')
        assert.deepEqual(calls[4], { name: 'Teste', company: { id: 'company-a' } })
        await repository[`get${model}s`]('company-a', { page: 1, limit: 10, isActive: false })
        assert.equal(calls[5].where.isActive, true)
        assert.equal(await repository.existsActiveById('company-a', 'id'), true)
        assert.deepEqual(calls[6], {
            where: { id: 'id', company: { id: 'company-a' }, isActive: true }
        })
    })
}
