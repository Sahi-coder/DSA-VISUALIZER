import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { Progress } from '../models/Progress.js'

function serializeProgress(doc) {
  return {
    algorithmId: doc.algorithmId,
    completed: Boolean(doc.completed),
    completedAt: doc.completedAt ?? null,
  }
}

export function createProgressRouter(ProgressModel = Progress) {
  const router = express.Router()
  router.use(requireAuth)

  router.get('/', async (req, res, next) => {
    try {
      const docs = await ProgressModel.find({ user: req.userId })
      return res.json({ progress: docs.map(serializeProgress) })
    } catch (error) {
      return next(error)
    }
  })

  router.post('/', async (req, res, next) => {
    try {
      const algorithmId = String(req.body?.algorithmId || '').trim()
      const completed =
        req.body?.completed === undefined ? true : req.body.completed

      if (!algorithmId) {
        return res.status(400).json({ error: 'algorithmId is required' })
      }
      if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'completed must be a boolean' })
      }

      const updated = await ProgressModel.findOneAndUpdate(
        { user: req.userId, algorithmId },
        {
          $set: {
            completed,
            completedAt: completed ? new Date() : null,
          },
        },
        {
          upsert: true,
          returnDocument: 'after',
          runValidators: true,
        }
      )

      return res.json({ item: serializeProgress(updated) })
    } catch (error) {
      return next(error)
    }
  })

  return router
}
