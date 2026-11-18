const { test } = require('node:test')
const assert = require('node:assert/strict')
const { CreateOperator } = require('../src/modules/operator/service/create.operator.service')
const UpdateOperator = require('../src/modules/operator/service/update.operator.service').default

for (const [action, Service] of [['create', CreateOperator], ['update', UpdateOperator]]) {
    function setup() {
        const calls = []
        const operator = {
            findById: async () => ({ id: 'operator-id', name: 'Operador' }),
            existName: async () => null,
            createOperator: async (companyId, data) => {
                calls.push(['create', companyId, data])
                return { id: 'operator-id', ...data }
            },
            updateOperator: async (id, data) => {
                calls.push(['update', id, data])
                return { affected: 1 }
            }
        }
        const position = {
            existsActiveById: async (...args) => { calls.push(['position', ...args]); return true }
        }
        const sector = {
            existsActiveById: async (...args) => { calls.push(['sector', ...args]); return true }
        }
        const service = new Service(operator, position, sector)
        const data = { name: 'Operador', position: 'position-id', sector: 'sector-id' }
        const execute = (input = data) => service.execute('company-a', input, 'operator-id')
        return { calls, position, sector, execute }
    }

    test(`operator ${action}: validates links through their own repositories before saving`, async () => {
        const { calls, execute } = setup()
        await execute()
        assert.deepEqual(calls.find(call => call[0] === 'position'), ['position', 'company-a', 'position-id'])
        assert.deepEqual(calls.find(call => call[0] === 'sector'), ['sector', 'company-a', 'sector-id'])
        assert.equal(calls.at(-1)[0], action)
    })

    for (const link of ['position', 'sector']) {
        test(`operator ${action}: rejects invalid or inactive ${link} without saving`, async () => {
            const state = setup()
            state[link].existsActiveById = async () => false
            await assert.rejects(state.execute(), error => error.statusCode === 404)
            assert.equal(state.calls.some(call => ['create', 'update'].includes(call[0])), false)
        })
    }

    if (action === 'update') {
        test('operator update: unrelated edits do not revalidate existing links', async () => {
            const { calls, execute } = setup()
            await execute({ isActive: false })
            assert.deepEqual(calls, [['update', 'operator-id', { isActive: false }]])
        })
    }
}
