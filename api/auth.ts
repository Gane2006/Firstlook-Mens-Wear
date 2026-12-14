import type { ServerResponse } from 'node:http'
import { readJsonBody, sendJson, signToken, verifyToken, type ApiRequest } from './_utils.js'

interface AuthPayload {
  action?: 'admin_login' | 'verify'
  email?: string
  password?: string
  token?: string
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  try {
    const body = await readJsonBody<AuthPayload>(req)
    if (body.action === 'verify') {
      const token = body.token || req.headers.authorization?.replace(/^Bearer\s+/i, '') || ''
      const decoded = token ? verifyToken(token) : null
      if (!decoded) {
        sendJson(res, 401, { valid: false, error: 'Invalid or expired token' })
        return
      }
      sendJson(res, 200, { valid: true, user: decoded })
      return
    }

    const expectedEmail = process.env.ADMIN_EMAIL || 'admin@firstlook.in'
    const expectedPassword = process.env.ADMIN_PASSWORD || 'admin123'

    if (body.email?.trim() !== expectedEmail || body.password !== expectedPassword) {
      sendJson(res, 401, { error: 'Invalid admin email or password' })
      return
    }

    const token = signToken({
      role: 'admin',
      email: expectedEmail,
      iat: Date.now(),
    })

    sendJson(res, 200, {
      token,
      user: { email: expectedEmail, role: 'admin' },
    })
  } catch {
    sendJson(res, 400, { error: 'Invalid request payload' })
  }
}
