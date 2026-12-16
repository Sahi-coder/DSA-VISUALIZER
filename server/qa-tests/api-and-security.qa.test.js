import fs from 'node:fs'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { connectDatabase } from '../src/config/db.js'
import { Progress } from '../src/models/Progress.js'
import { SavedInput } from '../src/models/SavedInput.js'
import { User } from '../src/models/User.js'

describe('Areas 5, 6 & 9: Express + Real Mongoose (mongodb-memory-server) API, Security & DB Failures', () => {
  let mongoServer
  let mongoUri
  let app

  beforeAll(async () => {
    process.env.JWT_SECRET = 'qa-test-jwt-secret-isolated'
    mongoServer = await MongoMemoryServer.create()
    mongoUri = mongoServer.getUri()

    // Confirm we are strictly connected to mongodb-memory-server, not any real DB
    expect(mongoUri).toMatch(/^mongodb:\/\/127\.0\.0\.1:\d+\//)
    await connectDatabase(mongoUri)
    app = createApp()
  })

  beforeEach(async () => {
    if (mongoose.connection.readyState === 1) {
      await User.deleteMany({})
      await SavedInput.deleteMany({})
      await Progress.deleteMany({})
    }
  })

  afterAll(async () => {
    await mongoose.disconnect()
    if (mongoServer) {
      await mongoServer.stop()
    }
  })

  it('API-01: GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
    expect(res.body.database).toBe('connected')
  })

  it('API-02 & SEC-01: Auth register, login, /me, bcrypt hashing & passwordHash hiding', async () => {
    // Validation errors -> 400
    const badReg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'bad', password: '123' })
    expect(badReg.status).toBe(400)

    // Register -> 201
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice QA', email: 'Alice@Example.com', password: 'secretPassword1' })
    expect(reg.status).toBe(201)
    expect(reg.body.token).toBeTruthy()
    expect(reg.body.user.email).toBe('alice@example.com')
    expect(reg.body.user.passwordHash).toBeUndefined()

    // Verify stored hash in MongoDB is bcrypt, never plaintext, and hidden by default
    const rawUser = await User.findOne({ email: 'alice@example.com' })
    expect(rawUser.passwordHash).toBeUndefined()
    const userWithHash = await User.findOne({ email: 'alice@example.com' }).select('+passwordHash')
    expect(userWithHash.passwordHash).toMatch(/^\$2[aby]\$/)
    expect(userWithHash.passwordHash).not.toBe('secretPassword1')
    expect(await bcrypt.compare('secretPassword1', userWithHash.passwordHash)).toBe(true)

    // Duplicate email (case-insensitive) -> 409
    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice 2', email: 'alice@example.com', password: 'secretPassword1' })
    expect(dup.status).toBe(409)

    // Login wrong password -> 401
    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrong' })
    expect(badLogin.status).toBe(401)

    // Login missing fields -> 400
    const emptyLogin = await request(app).post('/api/auth/login').send({ email: '' })
    expect(emptyLogin.status).toBe(400)

    // Login success -> 200
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'secretPassword1' })
    expect(login.status).toBe(200)
    expect(login.body.user.passwordHash).toBeUndefined()

    // /me success -> 200
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
    expect(me.status).toBe(200)
    expect(me.body.user.email).toBe('alice@example.com')

    // Deleted user token -> 404
    await User.deleteMany({})
    const deletedMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
    expect(deletedMe.status).toBe(404)
  })

  it('SEC-02: rejects expired, tampered, wrong-secret, alg:none, and malformed JWTs', async () => {
    const expired = jwt.sign({ sub: '123', email: 'a@b.com' }, process.env.JWT_SECRET, {
      expiresIn: -10,
    })
    const wrongSecret = jwt.sign({ sub: '123', email: 'a@b.com' }, 'attacker-secret')
    const valid = jwt.sign({ sub: '123', email: 'a@b.com' }, process.env.JWT_SECRET)
    const tampered = `${valid.slice(0, -4)}xxxx`
    const algNoneHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')
    const algNonePayload = Buffer.from(JSON.stringify({ sub: '123' })).toString('base64url')
    const algNone = `${algNoneHeader}.${algNonePayload}.`

    for (const badHeader of [
      '',
      'Basic abc123',
      `Bearer ${expired}`,
      `Bearer ${wrongSecret}`,
      `Bearer ${tampered}`,
      `Bearer ${algNone}`,
    ]) {
      const req = request(app).get('/api/auth/me')
      if (badHeader) req.set('Authorization', badHeader)
      const res = await req
      expect(res.status).toBe(401)
    }
  })

  it('API-03, API-04 & SEC-03: SavedInputs CRUD, Progress upsert/toggle & strict IDOR isolation', async () => {
    const regA = await request(app)
      .post('/api/auth/register')
      .send({ name: 'User A', email: 'a@test.com', password: 'password123' })
    const regB = await request(app)
      .post('/api/auth/register')
      .send({ name: 'User B', email: 'b@test.com', password: 'password123' })

    const tokenA = regA.body.token
    const tokenB = regB.body.token

    // Unauthenticated -> 401
    expect((await request(app).get('/api/inputs')).status).toBe(401)
    expect((await request(app).get('/api/progress')).status).toBe(401)

    // Invalid SavedInput payloads -> 400
    expect(
      (
        await request(app)
          .post('/api/inputs')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ algorithmId: '', label: 'x', payload: {} })
      ).status
    ).toBe(400)

    expect(
      (
        await request(app)
          .post('/api/inputs')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ algorithmId: 'bubble-sort', label: 'x'.repeat(81), payload: {} })
      ).status
    ).toBe(400)

    expect(
      (
        await request(app)
          .post('/api/inputs')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ algorithmId: 'bubble-sort', label: 'bad', payload: [1, 2] })
      ).status
    ).toBe(400)

    // Create two inputs for User A
    const in1 = await request(app)
      .post('/api/inputs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'bubble-sort', label: 'Case 1', payload: { array: [5, 1, 3] } })
    expect(in1.status).toBe(201)

    const in2 = await request(app)
      .post('/api/inputs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'binary-search', label: 'Case 2', payload: { array: [1, 2, 3], target: 2 } })
    expect(in2.status).toBe(201)

    // Filter by algorithmId
    const filtered = await request(app)
      .get('/api/inputs?algorithmId=bubble-sort')
      .set('Authorization', `Bearer ${tokenA}`)
    expect(filtered.status).toBe(200)
    expect(filtered.body.inputs).toHaveLength(1)
    expect(filtered.body.inputs[0].label).toBe('Case 1')

    // User B cannot see or delete User A's inputs (IDOR check)
    const listB = await request(app)
      .get('/api/inputs')
      .set('Authorization', `Bearer ${tokenB}`)
    expect(listB.body.inputs).toHaveLength(0)

    const delByB = await request(app)
      .delete(`/api/inputs/${in1.body.input.id}`)
      .set('Authorization', `Bearer ${tokenB}`)
    expect(delByB.status).toBe(404)
    expect(await SavedInput.countDocuments()).toBe(2)

    // Malformed ObjectId -> 400 CastError
    const badId = await request(app)
      .delete('/api/inputs/not-a-valid-object-id')
      .set('Authorization', `Bearer ${tokenA}`)
    expect(badId.status).toBe(400)
    expect(badId.body.error).toBe('Invalid resource ID')

    // User A deletes own input -> 200
    const delByA = await request(app)
      .delete(`/api/inputs/${in1.body.input.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
    expect(delByA.status).toBe(200)

    // Progress upsert & toggle (no duplicate DB rows)
    expect(
      (
        await request(app)
          .post('/api/progress')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ algorithmId: 'bubble-sort', completed: 'yes' })
      ).status
    ).toBe(400)

    const p1 = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'bubble-sort', completed: true })
    expect(p1.status).toBe(200)
    expect(p1.body.item.completed).toBe(true)

    const p2 = await request(app)
      .post('/api/progress')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'bubble-sort', completed: false })
    expect(p2.status).toBe(200)
    expect(p2.body.item.completed).toBe(false)
    expect(await Progress.countDocuments({ user: regA.body.user.id })).toBe(1)

    // User B has isolated empty progress
    const progB = await request(app)
      .get('/api/progress')
      .set('Authorization', `Bearer ${tokenB}`)
    expect(progB.body.progress).toHaveLength(0)
  })

  it('SEC-04 & API-05: blocks NoSQL operator injection and handles malformed JSON / 404s', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Target', email: 'target@test.com', password: 'password123' })

    const injLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: '' }, password: { $ne: '' } })
    expect(injLogin.status).toBe(401)

    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other@test.com', password: 'password123' })

    const injQuery = await request(app)
      .get('/api/inputs?algorithmId[$ne]=x')
      .set('Authorization', `Bearer ${reg.body.token}`)
    expect(injQuery.status).toBe(200)
    expect(injQuery.body.inputs).toEqual([])

    const badJson = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{broken')
    expect(badJson.status).toBe(400)

    const notFound = await request(app).get('/api/nonexistent')
    expect(notFound.status).toBe(404)
  })

  it('FAIL-02: handles missing/unreachable MongoDB URI and mid-request DB disconnect cleanly', async () => {
    await expect(connectDatabase('')).rejects.toThrow(/MONGODB_URI is not set/)
    await expect(connectDatabase('mongodb://127.0.0.1:27999/unreachable')).rejects.toThrow()

    // Ensure main connection is restored if needed, then test mid-request disconnect
    await mongoose.disconnect()
    const token = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, process.env.JWT_SECRET)
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
    expect([500, 404]).toContain(res.status)
    expect(res.body.error).toBeTruthy()
  })

  it('BUG-06 regression: server uses built-in node --watch instead of nodemon', () => {
    const serverRoot = path.resolve(import.meta.dirname, '..')
    const pkg = JSON.parse(fs.readFileSync(path.join(serverRoot, 'package.json'), 'utf8'))
    const lock = JSON.parse(fs.readFileSync(path.join(serverRoot, 'package-lock.json'), 'utf8'))

    expect(pkg.scripts.dev).toContain('node --watch')
    expect(pkg.scripts.dev).not.toContain('nodemon')
    expect(pkg.devDependencies?.nodemon).toBeUndefined()
    expect(pkg.dependencies?.nodemon).toBeUndefined()
    expect(lock.packages?.['node_modules/nodemon']).toBeUndefined()
  })
})
