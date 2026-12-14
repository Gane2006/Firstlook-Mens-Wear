import type { ServerResponse } from 'node:http'
import {
  isSupabaseConfigured,
  readJsonBody,
  sendJson,
  supabaseFetch,
  type ApiRequest,
} from './_utils.js'

interface OrderItemInput {
  productId: string
  name: string
  size: string
  qty: number
  price: number
}

interface CreateOrderInput {
  customerName: string
  phone: string
  email?: string
  address: string
  city: string
  pinCode: string
  paymentMethod: 'UPI' | 'COD' | 'ONLINE'
  items: OrderItemInput[]
  subtotal: number
  discount: number
  delivery: number
  total: number
  coupon?: string
}

const memoryOrders: Array<CreateOrderInput & { id: string; status: string; createdAt: string }> = []

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    if (isSupabaseConfigured()) {
      const dbRes = await supabaseFetch('orders?select=*&order=created_at.desc&limit=50')
      if (dbRes.ok) {
        const rows = await dbRes.json()
        sendJson(res, 200, { orders: rows, storage: 'supabase' })
        return
      }
    }
    sendJson(res, 200, { orders: memoryOrders, storage: 'memory' })
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  try {
    const body = await readJsonBody<CreateOrderInput>(req)
    if (!body.customerName?.trim() || !body.phone?.trim() || !Array.isArray(body.items) || body.items.length === 0) {
      sendJson(res, 400, { error: 'Missing required customer details or cart items' })
      return
    }

    const orderId = `#FL-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
    const orderRecord = {
      id: orderId,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      ...body,
    }

    if (isSupabaseConfigured()) {
      const dbRes = await supabaseFetch('orders', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          order_code: orderId,
          customer_name: body.customerName,
          phone: body.phone,
          email: body.email || null,
          address: `${body.address}, ${body.city} ${body.pinCode}`,
          payment_method: body.paymentMethod,
          items: body.items,
          total_amount: body.total,
          status: 'Confirmed',
        }),
      })
      if (!dbRes.ok) {
        const errText = await dbRes.text()
        sendJson(res, 502, { error: 'Failed to persist order', details: errText })
        return
      }
    } else {
      memoryOrders.unshift(orderRecord)
    }

    sendJson(res, 201, { order: orderRecord, storage: isSupabaseConfigured() ? 'supabase' : 'memory' })
  } catch {
    sendJson(res, 400, { error: 'Invalid order payload' })
  }
}
