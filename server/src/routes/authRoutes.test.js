import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createApp } from '../app.js'
import { createAuthRouter } from './authRoutes.js'

function createInMemoryUserModel() {
  const users = []
  let nextId = 1

  return {
    findOne({ email }) {
      const match = users.find((u) => u.email === email) ?? null
      const result = match ? { ...match } : null
      const withoutHash = result ? { ...result } : null
      if (withoutHash) delete withoutHash.passwordHash

      const query = {
        select(field) {
          if (field === '+passwordHash') {
            return Promise.resolve(result)
          }
          return Promise.resolve(withoutHash)
        },
        then(resolve, reject) {
          return Promise.resolve(withoutHash).then(resolve, reject)
        },
      }
      return query
    },
    async create({ name, email, passwordHash }) {
      const doc = {
        _id: `user-${nextId++}`,
        name,
        email,
        passwordHash,
      }
      users.push(doc)
      return { ...doc }
    },
    async findById(id) {
      const match = users.find((u) => u._id === id)
      if (!match) return null
      return { _id: match._id, name: match.name, email: match.email }
    },
  }
}

describe('Auth routes (/api/auth)', () => {
  let server
  let baseUrl

  before(async () => {
    process.env.JWT_SECRET = 'test-secret-for-auth-routes'
    const app = createApp({
      authRouter: createAuthRouter(createInMemoryUserModel()),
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

  it('registers a user, rejects duplicates, and enforces validation', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', password: '123' }),
    })
    assert.equal(badRes.status, 400)

    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sahithya',
        email: 'sahithya@example.com',
        password: 'password123',
      }),
    })
    assert.equal(res.status, 201)
    const body = await res.json()
    assert.ok(body.token)
    assert.equal(body.user.email, 'sahithya@example.com')
    assert.equal(body.user.passwordHash, undefined)

    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sahithya',
        email: 'SAHITHYA@example.com',
        password: 'password123',
      }),
    })
    assert.equal(dupRes.status, 409)
  })

  it('logs in with valid credentials and rejects wrong passwords', async () => {
    const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'sahithya@example.com',
        password: 'wrong-password',
      }),
    })
    assert.equal(wrongRes.status, 401)

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'sahithya@example.com',
        password: 'password123',
      }),
    })
    assert.equal(okRes.status, 200)
    const body = await okRes.json()
    assert.ok(body.token)
    assert.equal(body.user.name, 'Sahithya')
  })

  it('protects /api/auth/me with JWT middleware', async () => {
    const unauth = await fetch(`${baseUrl}/api/auth/me`)
    assert.equal(unauth.status, 401)

    const badToken = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    })
    assert.equal(badToken.status, 401)

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'sahithya@example.com',
        password: 'password123',
      }),
    })
    const { token } = await loginRes.json()

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(meRes.status, 200)
    const meBody = await meRes.json()
    assert.equal(meBody.user.email, 'sahithya@example.com')
  })
})
