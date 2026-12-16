import { verifyToken } from '../utils/jwt.js'

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const [scheme, token] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const decoded = verifyToken(token)
    req.userId = decoded.sub
    req.user = decoded
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
