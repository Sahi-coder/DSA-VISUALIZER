import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createApp } from './app.js'
import { createInputRouter } from './routes/inputRoutes.js'
import { signToken } from './utils/jwt.js'

describe('Express app health, 404, and error mapping', () => {
  let server
  let baseUrl
  let token

  before(async () => {
    process.env.JWT_SECRET = 'test-secret-app'
    token = signToken({ _id: 'user-1', email: 'u@example.com', name: 'User' })

    const fakeInputModel = {
      async findOneAndDelete() {
        const err = new Error('Cast to ObjectId failed')
        err.name = 'CastError'
        throw err
      },
    }

    const app = createApp({
      inputRouter: createInputRouter(fakeInputModel),
    })

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address()
        baseUrl = `http://127.0.0.1:${port}`
        resolve()
      })
    })
  })

  after(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  it('returns 200 on GET /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'ok')
    assert.equal(body.service, 'dsa-visualizer-api')
    assert.ok(body.timestamp)
  })

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`)
    assert.equal(res.status, 404)
    const body = await res.json()
    assert.match(body.error, /Route not found/)
  })

  it('returns 400 on malformed JSON body', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.error, 'Invalid JSON request body')
  })

  it('maps Mongoose CastError to 400 Invalid resource ID', async () => {
    const res = await fetch(`${baseUrl}/api/inputs/not-an-objectid`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.error, 'Invalid resource ID')
  })
})
