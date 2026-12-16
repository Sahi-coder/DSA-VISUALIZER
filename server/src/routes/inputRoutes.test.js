import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createApp } from '../app.js'
import { signToken } from '../utils/jwt.js'
import { createInputRouter } from './inputRoutes.js'

function createInMemoryInputModel() {
  const docs = []
  let nextId = 1

  return {
    find(filter) {
      const matched = docs.filter(
        (doc) =>
          doc.user === filter.user &&
          (!filter.algorithmId || doc.algorithmId === filter.algorithmId)
      )
      return {
        sort() {
          return Promise.resolve([...matched].reverse())
        },
        then(resolve, reject) {
          return Promise.resolve(matched).then(resolve, reject)
        },
      }
    },
    async create({ user, algorithmId, label, payload }) {
      const doc = {
        _id: `input-${nextId++}`,
        user,
        algorithmId,
        label,
        payload,
        createdAt: new Date().toISOString(),
      }
      docs.push(doc)
      return doc
    },
    async findOneAndDelete({ _id, user }) {
      const idx = docs.findIndex((doc) => doc._id === _id && doc.user === user)
      if (idx === -1) return null
      const [removed] = docs.splice(idx, 1)
      return removed
    },
  }
}

describe('Saved inputs routes (/api/inputs)', () => {
  let server
  let baseUrl
  let userAToken
  let userBToken

  before(async () => {
    process.env.JWT_SECRET = 'test-secret-for-inputs'
    userAToken = signToken({ _id: 'user-a', email: 'a@example.com', name: 'Alice' })
    userBToken = signToken({ _id: 'user-b', email: 'b@example.com', name: 'Bob' })

    const app = createApp({
      inputRouter: createInputRouter(createInMemoryInputModel()),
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

  it('requires authentication on all routes', async () => {
    const res = await fetch(`${baseUrl}/api/inputs`)
    assert.equal(res.status, 401)
  })

  it('creates, filters, and enforces ownership on delete', async () => {
    const bad = await fetch(`${baseUrl}/api/inputs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ algorithmId: 'bubble-sort', label: '', payload: {} }),
    })
    assert.equal(bad.status, 400)

    const createRes = await fetch(`${baseUrl}/api/inputs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        algorithmId: 'bubble-sort',
        label: 'Reverse 5',
        payload: { array: [5, 4, 3, 2, 1] },
      }),
    })
    assert.equal(createRes.status, 201)
    const { input } = await createRes.json()
    assert.equal(input.label, 'Reverse 5')

    const listRes = await fetch(`${baseUrl}/api/inputs?algorithmId=bubble-sort`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    })
    assert.equal(listRes.status, 200)
    const listBody = await listRes.json()
    assert.equal(listBody.inputs.length, 1)

    // User B must not be able to delete User A's saved input
    const forbiddenDel = await fetch(`${baseUrl}/api/inputs/${input.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userBToken}` },
    })
    assert.equal(forbiddenDel.status, 404)

    const okDel = await fetch(`${baseUrl}/api/inputs/${input.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userAToken}` },
    })
    assert.equal(okDel.status, 200)
  })
})
