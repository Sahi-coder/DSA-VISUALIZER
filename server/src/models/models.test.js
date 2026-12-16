import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import mongoose from 'mongoose'
import { Progress } from './Progress.js'
import { SavedInput } from './SavedInput.js'
import { User } from './User.js'

describe('Mongoose models schema validation', () => {
  it('validates User fields, normalizes email, and hides passwordHash by default', async () => {
    const invalid = new User({ name: 'A', email: 'not-an-email' })
    await assert.rejects(invalid.validate(), (err) => {
      assert.ok(err.errors.name)
      assert.ok(err.errors.email)
      assert.ok(err.errors.passwordHash)
      return true
    })

    const valid = new User({
      name: '  Sahithya  ',
      email: 'USER@Example.com ',
      passwordHash: '$2a$10$hashedvalue',
    })
    await valid.validate()
    assert.equal(valid.name, 'Sahithya')
    assert.equal(valid.email, 'user@example.com')
    assert.equal(User.schema.path('passwordHash').options.select, false)
  })

  it('validates SavedInput required fields', async () => {
    const missing = new SavedInput({})
    await assert.rejects(missing.validate(), (err) => {
      assert.ok(err.errors.user)
      assert.ok(err.errors.algorithmId)
      assert.ok(err.errors.label)
      assert.ok(err.errors.payload)
      return true
    })

    const valid = new SavedInput({
      user: new mongoose.Types.ObjectId(),
      algorithmId: 'bubble-sort',
      label: 'Reverse 5',
      payload: { array: [5, 4, 3, 2, 1] },
    })
    await valid.validate()
  })

  it('validates Progress defaults and unique compound index', async () => {
    const progress = new Progress({
      user: new mongoose.Types.ObjectId(),
      algorithmId: 'binary-search',
    })
    await progress.validate()
    assert.equal(progress.completed, true)
    assert.ok(progress.completedAt instanceof Date)

    const indexes = Progress.schema.indexes()
    assert.ok(
      indexes.some(
        ([fields, options]) =>
          fields.user === 1 &&
          fields.algorithmId === 1 &&
          options.unique === true
      )
    )
  })
})
