import type { ServerResponse } from 'node:http'
import {
  isSupabaseConfigured,
  readJsonBody,
  sendJson,
  supabaseFetch,
  verifyToken,
  type ApiRequest,
} from './_utils.js'

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    if (isSupabaseConfigured()) {
      const dbRes = await supabaseFetch('products?select=*&order=id.asc')
      if (dbRes.ok) {
        sendJson(res, 200, { products: await dbRes.json(), storage: 'supabase' })
        return
      }
    }
    sendJson(res, 200, { products: null, storage: 'client-seed' })
    return
  }

  if (req.method === 'POST') {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '') || ''
    if (!verifyToken(token)) {
      sendJson(res, 401, { error: 'Admin authentication required' })
      return
    }
    try {
      const body = await readJsonBody<Record<string, unknown>>(req)
      if (!body.name || !body.price) {
        sendJson(res, 400, { error: 'Product name and price are required' })
        return
      }
      if (isSupabaseConfigured()) {
        const dbRes = await supabaseFetch('products', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(body),
        })
        if (dbRes.ok) {
          sendJson(res, 201, { product: await dbRes.json(), storage: 'supabase' })
          return
        }
      }
      sendJson(res, 201, { product: { id: String(Date.now()), ...body }, storage: 'memory' })
    } catch {
      sendJson(res, 400, { error: 'Invalid product payload' })
    }
    return
  }

  sendJson(res, 405, { error: 'Method not allowed' })
}
