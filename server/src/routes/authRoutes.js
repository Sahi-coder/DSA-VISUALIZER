import bcrypt from 'bcryptjs'
import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { User } from '../models/User.js'
import { signToken } from '../utils/jwt.js'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/
const SALT_ROUNDS = 10

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  }
}

export function createAuthRouter(UserModel = User) {
  const router = express.Router()

  router.post('/register', async (req, res, next) => {
    try {
      const name = String(req.body?.name || '').trim()
      const email = String(req.body?.email || '').trim().toLowerCase()
      const password = String(req.body?.password || '')

      if (name.length < 2) {
        return res.status(400).json({ error: 'Name must be at least 2 characters' })
      }
      if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address' })
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' })
      }

      const existing = await UserModel.findOne({ email })
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists' })
      }

      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
      const user = await UserModel.create({ name, email, passwordHash })
      const token = signToken(user)

      return res.status(201).json({
        token,
        user: sanitizeUser(user),
      })
    } catch (error) {
      return next(error)
    }
  })

  router.post('/login', async (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase()
      const password = String(req.body?.password || '')

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' })
      }

      const query = UserModel.findOne({ email })
      const user =
        typeof query?.select === 'function'
          ? await query.select('+passwordHash')
          : await query

      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' })
      }

      const matches = await bcrypt.compare(password, user.passwordHash)
      if (!matches) {
        return res.status(401).json({ error: 'Invalid email or password' })
      }

      const token = signToken(user)
      return res.json({
        token,
        user: sanitizeUser(user),
      })
    } catch (error) {
      return next(error)
    }
  })

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await UserModel.findById(req.userId)
      if (!user) {
        return res.status(404).json({ error: 'User not found' })
      }
      return res.json({ user: sanitizeUser(user) })
    } catch (error) {
      return next(error)
    }
  })

  return router
}
