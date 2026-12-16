import dotenv from 'dotenv'
import { createApp } from './app.js'
import { connectDatabase } from './config/db.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })

const PORT = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    await connectDatabase()
    const app = createApp()
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
