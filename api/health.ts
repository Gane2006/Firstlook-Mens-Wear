import type { ServerResponse } from 'node:http'
import { isSupabaseConfigured, sendJson, type ApiRequest } from './_utils.js'

export default function handler(req: ApiRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  sendJson(res, 200, {
    status: 'ok',
    service: 'firstlook-menswear-api',
    storage: isSupabaseConfigured() ? 'supabase' : 'memory',
    timestamp: new Date().toISOString(),
  })
}
