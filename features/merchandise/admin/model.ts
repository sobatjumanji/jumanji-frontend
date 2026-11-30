export type AdminItem = {
  sku: string
  name: string
  quantity: number
  unitPrice: number
  options: string[]
  contents: string[]
}

export type AdminOrder = {
  id: string
  buyer_name: string
  buyer_email: string
  items: AdminItem[]
  total: number
  created_at: string
  paid_at: string | null
  ready_at: string | null
  collected_at: string | null
  pickup_code: string | null
  payment_status: 'pending' | 'paid' | 'expired' | 'failed'
}

export type AdminMetrics = {
  paid: number
  revenue: number
  pending: number
  packing: number
  ready: number
  collected: number
}

export const adminSearchLimit = 25
