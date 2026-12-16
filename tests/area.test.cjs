const { test } = require('node:test')
const assert = require('node:assert/strict')
const { AppDataSource } = require('../src/shared/database/data-source')
const { CreateAreaSchema } = require('../src/modules/area/dto/schemas/create.area')
const { UpdateAreaSchema } = require('../src/modules/area/dto/schemas/update.area')
const { areaIdParamsSchema } = require('../src/modules/area/dto/schemas/area.params.schema')
const { CreateArea } = require('../src/modules/area/service/create.area.service')
const UpdateArea = require('../src/modules/area/service/update.area.service').default
const CancelArea = require('../src/modules/area/service/cancel.area.service').default
const GetArea = require('../src/modules/area/service/get.area.service').default
const AreaRepository = require('../src/modules/area/repository/area.repository').default
const status = code => error => error.statusCode === code

test('area: validates names and UUIDs', async () => {
    for (const schema of [CreateAreaSchema, UpdateAreaSchema]) {
        assert.deepEqual(await schema.validate({ name: ' Silos ' }), { name: 'Silos' })
        for (const body of [{}, { name: ' ' }, { name: 'x'.repeat(101) }]) {
            await assert.rejects(schema.validate(body))
        }
    }
    await assert.rejects(areaIdParamsSchema.validate({ id: 'invalid' }))
})

test('area: create normalizes names and rejects duplicates', async () => {
    const repository = {
        existName: async (companyId, name) => {
            assert.equal(companyId, 'company-a')
            assert.equal(name, 'SILOS')
            return null
        },
        createArea: async (companyId, data) => ({ companyId, ...data })
    }
    const service = new CreateArea(repository)
    assert.deepEqual(await service.execute('company-a', { name: ' Silos ' }), {
        companyId: 'company-a', name: 'SILOS'
    })
    repository.existName = async () => ({ id: 'other' })
    await assert.rejects(service.execute('company-a', { name: 'Silos' }), status(409))
})

test('area: update accepts own name, rejects duplicates and missing records', async () => {
    const repository = {
        findById: async () => ({ id: 'area-a' }),
        existName: async () => ({ id: 'area-a' }),
        updateArea: async (companyId, id, data) => {
            assert.equal(companyId, 'company-a')
            assert.equal(id, 'area-a')
            assert.deepEqual(data, { name: 'SILOS' })
            return { affected: 1 }
        }
    }
    const service = new UpdateArea(repository)
    assert.equal(await service.execute('company-a', { name: ' Silos ' }, 'area-a'), true)
    repository.existName = async () => ({ id: 'other' })
    await assert.rejects(service.execute('company-a', { name: 'Silos' }, 'area-a'), status(409))
    repository.findById = async () => null
    await assert.rejects(service.execute('company-a', { name: 'Silos' }, 'area-a'), status(404))
})

test('area: cancellation preserves locations and is idempotent', async () => {
    const record = { isActive: true, locations: ['silo-31', 'silo-32'] }
    let writes = 0
    const repository = {
        findById: async () => record,
        cancelArea: async () => { writes++; record.isActive = false; return { affected: 1 } }
    }
    const service = new CancelArea(repository)
    assert.equal(await service.execute('company-a', 'area-a'), true)
    assert.equal(await service.execute('company-a', 'area-a'), true)
    assert.equal(writes, 1)
    assert.deepEqual(record.locations, ['silo-31', 'silo-32'])
    repository.findById = async () => null
    await assert.rejects(service.execute('company-a', 'area-a'), status(404))
})

test('area: list returns the full result including an empty array', async () => {
    const areas = Array.from({ length: 12 }, (_, index) => ({ id: String(index) }))
    const repository = {
        getAreas: async companyId => {
            assert.equal(companyId, 'company-a')
            return [areas, areas.length]
        }
    }
    const service = new GetArea(repository)
    assert.deepEqual(await service.execute('company-a', {}), { data: areas, meta: null })
    repository.getAreas = async () => [[], 0]
    assert.deepEqual(await service.execute('company-a', {}), { data: [], meta: null })
})

test('area: repository scopes reads and writes to company and lists active areas', async () => {
    const calls = []
    const fake = {
        findAndCount: async options => { calls.push(options); return [[], 0] },
        findOneBy: async options => { calls.push(options); return null },
        update: async (where, data) => { calls.push({ where, data }); return { affected: 1 } },
        create: data => data,
        save: async data => { calls.push(data); return data }
    }
    const original = AppDataSource.getRepository
    let repository
    try {
        AppDataSource.getRepository = () => fake
        repository = new AreaRepository()
    } finally {
        AppDataSource.getRepository = original
    }
    await repository.getAreas('company-a', {})
    assert.deepEqual(calls[0], {
        where: { company: { id: 'company-a' }, isActive: true },
        skip: undefined, take: undefined, order: { createdAt: 'ASC', id: 'ASC' }
    })
    await repository.findById('company-a', 'area-a')
    await repository.existName('company-a', 'SILOS')
    for (const call of calls.slice(1)) assert.equal(call.company.id, 'company-a')
    await repository.updateArea('company-a', 'area-a', { name: 'SILOS' })
    await repository.cancelArea('company-a', 'area-a')
    for (const call of calls.slice(3)) assert.equal(call.where.company.id, 'company-a')
    assert.deepEqual(calls[4].data, { isActive: false })
    await repository.createArea('company-a', { name: 'SILOS' })
    assert.deepEqual(calls[5], { name: 'SILOS', company: { id: 'company-a' } })
})
