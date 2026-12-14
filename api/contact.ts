import type { ServerResponse } from 'node:http'
import {
  isSupabaseConfigured,
  readJsonBody,
  sendJson,
  supabaseFetch,
  verifyToken,
  type ApiRequest,
} from './_utils.js'

interface ContactPayload {
  name?: string
  phone?: string
  message?: string
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '') || ''
    if (!verifyToken(token)) {
      sendJson(res, 401, { error: 'Unauthorized' })
      return
    }
    if (isSupabaseConfigured()) {
      const dbRes = await supabaseFetch('inquiries?select=*&order=created_at.desc&limit=50')
      if (dbRes.ok) {
        sendJson(res, 200, { inquiries: await dbRes.json() })
        return
      }
    }
    sendJson(res, 200, { inquiries: [] })
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  try {
    const body = await readJsonBody<ContactPayload>(req)
    if (!body.name?.trim() || !body.phone?.trim() || !body.message?.trim()) {
      sendJson(res, 400, { error: 'Name, mobile/WhatsApp, and inquiry message are required' })
      return
    }

    if (isSupabaseConfigured()) {
      const dbRes = await supabaseFetch('inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: body.name.trim(),
          phone: body.phone.trim(),
          message: body.message.trim(),
        }),
      })
      if (!dbRes.ok) {
        sendJson(res, 502, { error: 'Failed to store inquiry' })
        return
      }
    }

    sendJson(res, 201, {
      ok: true,
      message: 'Inquiry received. Our Sendurai store team will reach out shortly.',
    })
  } catch {
    sendJson(res, 400, { error: 'Invalid contact payload' })
  }
}
