import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createApp } from '../app.js'
import { signToken } from '../utils/jwt.js'
import { createProgressRouter } from './progressRoutes.js'

function createInMemoryProgressModel() {
  const docs = []

  return {
    async find({ user }) {
      return docs.filter((doc) => doc.user === user)
    },
    async findOneAndUpdate({ user, algorithmId }, update, _options) {
      let existing = docs.find(
        (doc) => doc.user === user && doc.algorithmId === algorithmId
      )
      if (!existing) {
        existing = {
          user,
          algorithmId,
          completed: update.$set.completed,
          completedAt: update.$set.completedAt,
        }
        docs.push(existing)
      } else {
        existing.completed = update.$set.completed
        existing.completedAt = update.$set.completedAt
      }
      return { ...existing }
    },
  }
}

describe('Progress routes (/api/progress)', () => {
  let server
  let baseUrl
  let userAToken
  let userBToken

  before(async () => {
    process.env.JWT_SECRET = 'test-secret-for-progress'
    userAToken = signToken({ _id: 'user-a', email: 'a@example.com', name: 'Alice' })
    userBToken = signToken({ _id: 'user-b', email: 'b@example.com', name: 'Bob' })

    const app = createApp({
      progressRouter: createProgressRouter(createInMemoryProgressModel()),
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

  it('requires authentication', async () => {
    const res = await fetch(`${baseUrl}/api/progress`)
    assert.equal(res.status, 401)
  })

  it('validates input, upserts/toggles progress, and isolates users', async () => {
    const bad = await fetch(`${baseUrl}/api/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ algorithmId: '', completed: 'yes' }),
    })
    assert.equal(bad.status, 400)

    const markDone = await fetch(`${baseUrl}/api/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ algorithmId: 'bubble-sort', completed: true }),
    })
    assert.equal(markDone.status, 200)
    const doneBody = await markDone.json()
    assert.equal(doneBody.item.completed, true)

    const toggleOff = await fetch(`${baseUrl}/api/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ algorithmId: 'bubble-sort', completed: false }),
    })
    assert.equal(toggleOff.status, 200)
    assert.equal((await toggleOff.json()).item.completed, false)

    const userBList = await fetch(`${baseUrl}/api/progress`, {
      headers: { Authorization: `Bearer ${userBToken}` },
    })
    assert.equal((await userBList.json()).progress.length, 0)
  })
})
