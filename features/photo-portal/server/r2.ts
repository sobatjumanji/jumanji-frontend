import { AwsClient } from 'aws4fetch'
import { requiredEnv } from './http'

let config: { client: AwsClient; bucketUrl: string } | undefined

export function r2Config() {
  if (!config) {
    const account = requiredEnv('R2_ACCOUNT_ID')
    const bucket = requiredEnv('R2_BUCKET_NAME')
    if (!/^[a-f\d]{32}$/i.test(account) || !/^[a-z\d][a-z\d-]{1,61}[a-z\d]$/.test(bucket)) {
      throw new Error('Invalid R2 account ID or bucket name')
    }
    config = {
      bucketUrl: `https://${account}.r2.cloudflarestorage.com/${bucket}`,
      client: new AwsClient({
        region: 'auto', service: 's3',
        accessKeyId: requiredEnv('R2_ACCESS_KEY_ID'),
        secretAccessKey: requiredEnv('R2_SECRET_ACCESS_KEY'),
      }),
    }
  }
  return config
}

function objectPath(key: string) {
  return key.split('/').map(encodeURIComponent).join('/')
}

export function r2PublicUrl(key: string) {
  const configured = process.env.R2_PUBLIC_ORIGIN?.trim()
  if (!configured) return null
  const url = new URL(configured)
  if (url.protocol !== 'https:' || configured.replace(/\/$/, '') !== url.origin) {
    throw new Error('R2_PUBLIC_ORIGIN must be an HTTPS origin')
  }
  return `${url.origin}/${objectPath(key)}`
}

async function objectRequest(key: string, init: RequestInit) {
  const { client, bucketUrl } = r2Config()
  const request = await client.sign(`${bucketUrl}/${objectPath(key)}`, init)
  // Keep the original byte buffer so fetch can send a known-length PUT body.
  return fetch(request.url, {
    ...init,
    headers: request.headers,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12_000),
  })
}

export class R2ResponseError extends Error {
  constructor(readonly status: number) {
    super(`R2 request failed (${status})`)
  }
}

export async function r2Put(key: string, data: Buffer, mime: string) {
  const init = { method: 'PUT', headers: { 'Content-Type': mime }, body: new Uint8Array(data) }
  // Retrying the same key and bytes also covers a lost response after R2 saved the object.
  const response = await objectRequest(key, init).catch((error: unknown) => {
    if (error instanceof TypeError && error.message === 'fetch failed') return null
    if (error instanceof Error && error.name === 'TimeoutError') return null
    throw error
  })
  await response?.body?.cancel()
  if (response?.ok) return
  if (response && response.status < 500 && response.status !== 429) {
    throw new R2ResponseError(response.status)
  }
  const retry = await objectRequest(key, init)
  await retry.body?.cancel()
  if (!retry.ok) throw new R2ResponseError(retry.status)
}

export function r2Get(key: string) {
  return objectRequest(key, { method: 'GET' })
}

export async function r2Delete(key: string) {
  const response = await objectRequest(key, { method: 'DELETE' })
  await response.body?.cancel()
  if (!response.ok && response.status !== 404) throw new Error(`R2 deletion failed (${response.status})`)
}
