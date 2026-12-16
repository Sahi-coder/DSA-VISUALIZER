import cors from 'cors'
import express from 'express'
import { getDatabaseStatus } from './config/db.js'
import { createAuthRouter } from './routes/authRoutes.js'
import { createInputRouter } from './routes/inputRoutes.js'
import { createProgressRouter } from './routes/progressRoutes.js'

export function createApp({ authRouter, inputRouter, progressRouter } = {}) {
  const app = express()
  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    })
  )
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'dsa-visualizer-api',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    })
  })

  app.use('/api/auth', authRouter ?? createAuthRouter())
  app.use('/api/inputs', inputRouter ?? createInputRouter())
  app.use('/api/progress', progressRouter ?? createProgressRouter())

  app.use((req, res) => {
    res.status(404).json({
      error: `Route not found: ${req.method} ${req.originalUrl}`,
    })
  })

  app.use((err, _req, res, _next) => {
    const status = err.status || 500
    res.status(status).json({
      error: err.message || 'Internal server error',
    })
  })

  return app
}
