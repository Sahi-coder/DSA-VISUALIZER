import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { SavedInput } from '../models/SavedInput.js'

function serializeInput(doc) {
  return {
    id: doc._id.toString(),
    algorithmId: doc.algorithmId,
    label: doc.label,
    payload: doc.payload,
    createdAt: doc.createdAt,
  }
}

export function createInputRouter(SavedInputModel = SavedInput) {
  const router = express.Router()
  router.use(requireAuth)

  router.get('/', async (req, res, next) => {
    try {
      const filter = { user: req.userId }
      const algorithmId = String(req.query?.algorithmId || '').trim()
      if (algorithmId) {
        filter.algorithmId = algorithmId
      }

      const query = SavedInputModel.find(filter)
      const docs =
        typeof query?.sort === 'function'
          ? await query.sort({ createdAt: -1 })
          : await query

      return res.json({ inputs: docs.map(serializeInput) })
    } catch (error) {
      return next(error)
    }
  })

  router.post('/', async (req, res, next) => {
    try {
      const algorithmId = String(req.body?.algorithmId || '').trim()
      const label = String(req.body?.label || '').trim()
      const payload = req.body?.payload

      if (!algorithmId) {
        return res.status(400).json({ error: 'algorithmId is required' })
      }
      if (!label || label.length > 80) {
        return res.status(400).json({ error: 'Label must be 1–80 characters' })
      }
      if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
        return res.status(400).json({ error: 'Payload must be an object' })
      }

      const created = await SavedInputModel.create({
        user: req.userId,
        algorithmId,
        label,
        payload,
      })

      return res.status(201).json({ input: serializeInput(created) })
    } catch (error) {
      return next(error)
    }
  })

  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await SavedInputModel.findOneAndDelete({
        _id: req.params.id,
        user: req.userId,
      })

      if (!deleted) {
        return res.status(404).json({ error: 'Saved input not found' })
      }

      return res.json({ deletedId: req.params.id })
    } catch (error) {
      return next(error)
    }
  })

  return router
}
