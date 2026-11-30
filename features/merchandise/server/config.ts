import { catalogIsPlaceholder } from '../catalog'

export function checkoutEnabled() {
  return process.env.MERCH_CHECKOUT_ENABLED === 'true' &&
    !(catalogIsPlaceholder && process.env.MIDTRANS_PRODUCTION === 'true')
}

export function merchOrigin(request?: Request) {
  const value = process.env.MERCH_ORIGIN ?? (process.env.NODE_ENV === 'development' && request
    ? new URL(request.url).origin : '')
  const url = new URL(value)
  if (url.origin !== value || (url.protocol !== 'https:' && process.env.NODE_ENV !== 'development')) {
    throw new Error('MERCH_ORIGIN must be the exact public origin')
  }
  return url.origin
}

export function receiptSender(value = process.env.MERCH_RECEIPT_FROM) {
  const sender = value?.trim() ?? ''
  if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(sender)) return sender
  if (/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(sender)) {
    return `merchandise@${sender}`
  }
  throw new Error('MERCH_RECEIPT_FROM must be an email address or a verified sender domain')
}

export function orderPath(token: string) {
  return `/merchandise/order/${token}`
}
