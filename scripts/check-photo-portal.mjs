import assert from 'node:assert/strict'
import sharp from 'sharp'

// Run against a freshly seeded, disposable database and R2 bucket or a local storage stub.
const origin = process.env.PHOTO_TEST_ORIGIN
const adminPassword = process.env.PHOTO_ADMIN_PASSWORD
const secrets = JSON.parse(process.env.PHOTO_SCOPE_SECRETS || '{}')
if (!origin || !adminPassword || !secrets.unair || !secrets.its) {
  throw new Error('Set PHOTO_TEST_ORIGIN, PHOTO_ADMIN_PASSWORD and test scope secrets (unair and its).')
}

async function request(action, expected, { method = 'GET', data, cookie, from = origin } = {}) {
  const headers = { Origin: from }
  if (cookie) headers.Cookie = cookie
  if (data && !(data instanceof FormData)) headers['Content-Type'] = 'application/json'
  const response = await fetch(`${origin}/api/photo-portal/${action}`, {
    method, headers, body: !data || data instanceof FormData ? data : JSON.stringify(data),
  })
  const result = await response.json()
  assert.equal(response.status, expected, `${method} ${action}: ${result.error || response.status}`)
  assert.match(response.headers.get('cache-control'), /no-store/)
  return { ...result, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}

async function preview(expected, cookie, id, { mime, data, admin = false } = {}) {
  const action = `preview?personId=${encodeURIComponent(id)}${admin ? '&admin=1' : ''}`
  if (expected !== 200) return request(action, expected, { cookie })
  const response = await fetch(`${origin}/api/photo-portal/${action}`, { headers: { Cookie: cookie } })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), mime)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), data)
}

function photo(id, data, mime) {
  const form = new FormData()
  form.set('personId', id)
  form.set('detail', 'Jurusan untuk uji portal')
  form.set('photo', new Blob([data], { type: mime }), 'photo')
  return form
}

assert.deepEqual((await request('session', 200)).people, [])
await request('admin', 401)
await request('access', 403, { method: 'POST', from: 'https://different.invalid' })
await request('access', 401, { method: 'POST', data: { scope: 'unair', secret: 'wrong-key' } })
const unair = await request('access', 200, { method: 'POST', data: { scope: 'unair', secret: secrets.unair } })
const its = await request('access', 200, { method: 'POST', data: { scope: 'its', secret: secrets.its } })
assert(unair.people.every((person) => person.scope === 'unair' && !Object.hasOwn(person, 'driveFileId')))
const admin = await request('admin-access', 200, {
  method: 'POST', data: { username: process.env.PHOTO_ADMIN_USERNAME || 'itdev', password: adminPassword },
})
const campusPeople = admin.people.filter(({ scope }) => scope !== 'panitia')
assert.equal(campusPeople.length, 20) // Only continuing campuses have seeded Koji.
assert(admin.people.every(({ scope }) => !['umm', 'uii', 'uinwasongo', 'uinsyarif'].includes(scope)))
await request('access', 400, { method: 'POST', data: { scope: 'umm', secret: 'retired' } })
assert(campusPeople.every((person) => person.role === 'koji'))
assert(admin.people.every((person) => person.scope !== 'panitia' || person.role === 'panitia'))
assert.equal(unair.people.length, 1)
await request('roster', 400, { method: 'POST', cookie: admin.cookie, data: { scope: 'unair', role: 'panitia', name: 'Test' } })
await request('roster', 409, { method: 'POST', cookie: admin.cookie, data: { scope: 'unair', role: 'koji', name: 'Test' } })
const { person } = await request('roster', 201, {
  method: 'POST', cookie: admin.cookie, data: { scope: 'unair', role: 'soji', name: `Uji Soji ${Date.now()}` },
})
const square = await sharp({ create: { width: 80, height: 80, channels: 3, background: '#5522aa' } }).jpeg().toBuffer()
const nonSquare = await sharp(square).resize(60, 80, { fit: 'fill' }).jpeg().toBuffer()
const opaque = await sharp(square).ensureAlpha().png().toBuffer()
const alpha = await sharp({ create: { width: 80, height: 80, channels: 4, background: '#00000000' } })
  .composite([{
    input: { create: { width: 60, height: 60, channels: 3, background: '#5522aa' } },
    left: 8, top: 8,
  }]).png().toBuffer()
const koji = unair.people.find((p) => p.role === 'koji')
const upload = (expected, cookie, id, data, mime) => request('upload', expected, { method: 'POST', cookie, data: photo(id, data, mime) })
await upload(404, its.cookie, person.id, square, 'image/jpeg')
await upload(400, unair.cookie, person.id, nonSquare, 'image/jpeg')
await upload(400, unair.cookie, koji.id, opaque, 'image/png')
const saved = await upload(201, unair.cookie, person.id, square, 'image/jpeg')
assert(saved.person.uploadedAt && !Object.hasOwn(saved.person, 'driveFileId'))
assert(!Object.hasOwn(saved.person, 'r2ObjectKey'))
if (process.env.R2_PUBLIC_ORIGIN) {
  const url = new URL(saved.person.photoUrl)
  assert.equal(url.origin, new URL(process.env.R2_PUBLIC_ORIGIN).origin)
  assert.match(url.pathname, new RegExp(`^/photos/${person.id}/[a-f0-9-]+\\.jpg$`))
  assert.equal(url.search, '')
  const publicPhoto = await fetch(url, { credentials: 'omit', redirect: 'error' })
  assert.equal(publicPhoto.status, 200)
  assert.deepEqual(Buffer.from(await publicPhoto.arrayBuffer()), square)
} else {
  assert.equal(saved.person.photoUrl, null)
}
assert.equal((await request('session', 200, { cookie: unair.cookie })).people.find((p) => p.id === person.id).detail, 'Jurusan untuk uji portal')
await preview(401, undefined, person.id)
await preview(404, its.cookie, person.id)
await preview(401, unair.cookie, person.id, { admin: true })
await preview(200, unair.cookie, person.id, { mime: 'image/jpeg', data: square })
await preview(200, admin.cookie, person.id, { admin: true, mime: 'image/jpeg', data: square })
await upload(409, unair.cookie, person.id, square, 'image/jpeg')
await request('roster', 409, { method: 'DELETE', cookie: admin.cookie, data: { id: person.id } })
const tracker = await request('admin', 200, { cookie: admin.cookie })
assert.equal(tracker.people.find((p) => p.id === person.id).uploadedAt, saved.person.uploadedAt)
const cleared = await request('upload', 200, { method: 'DELETE', cookie: admin.cookie, data: { id: person.id } })
assert.equal(cleared.person.uploadedAt, null)
await preview(404, unair.cookie, person.id)
await request('roster', 200, { method: 'DELETE', cookie: admin.cookie, data: { id: person.id } })
await upload(201, unair.cookie, koji.id, alpha, 'image/png')
await request('upload', 200, { method: 'DELETE', cookie: admin.cookie, data: { id: koji.id } })
await request('admin-leave', 200, { method: 'POST', cookie: admin.cookie })
console.log('Photo portal smoke test passed (authentication, scope isolation, photo validation, upload, and deletion).')
