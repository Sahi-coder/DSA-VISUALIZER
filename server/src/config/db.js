import mongoose from 'mongoose'

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

export function getDatabaseStatus() {
  return READY_STATES[mongoose.connection.readyState] ?? 'unknown'
}

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to server/.env before starting the server.')
  }

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  })
  const { host, name } = connection.connection
  console.log(`MongoDB connected: ${host}/${name}`)
  return connection
}
