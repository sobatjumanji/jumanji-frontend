import assert from 'node:assert/strict'
import sharp from 'sharp'

// Run against a freshly seeded, disposable database and private R2 bucket or storage stub.
// Enable the public site (SITE_COMING_SOON=false) and leave R2_PUBLIC_ORIGIN unset.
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
  assert.equal(response.status, expected, `${method} ${action}: ${await response.clone().text()}`)
  assert.match(response.headers.get('cache-control'), /no-store/)
  return { ...await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] }
}

async function assertPhoto(response, mime, data) {
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), mime)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), data)
}

async function preview(expected, cookie, id, { mime, data, admin = false } = {}) {
  const action = `preview?personId=${encodeURIComponent(id)}${admin ? '&admin=1' : ''}`
  if (expected !== 200) return request(action, expected, { cookie })
  const response = await fetch(`${origin}/api/photo-portal/${action}`, {
    headers: { Cookie: cookie }, redirect: 'error',
  })
  await assertPhoto(response, mime, data)
}

const photoPath = (id) => `/api/soji-photo/${id}`

async function publicPhoto(id, expected) {
  const response = await fetch(`${origin}${photoPath(id)}`, { redirect: 'manual' })
  assert.equal(response.status, expected, `GET ${photoPath(id)}`)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.equal(response.headers.get('location'), null)
  return response
}

async function campusPage(scope) {
  const response = await fetch(`${origin}/kampus/${scope}`, { redirect: 'error' })
  assert.equal(response.status, 200, `GET /kampus/${scope}`)
  const html = await response.text()
  return { html, markup: html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '') }
}

function absent(page, ...values) {
  for (const value of values) assert(!page.html.includes(value), `Public page leaked ${value}`)
}

function showsProfile(page, person, detail) {
  for (const value of [person.name, detail, photoPath(person.id)]) {
    assert(page.markup.includes(value), `Public page markup missing ${value}`)
  }
  absent(page, `photos/${person.id}/`)
}

function noStorageKeys(person) {
  assert(!Object.hasOwn(person, 'driveFileId'))
  assert(!Object.hasOwn(person, 'r2ObjectKey'))
}

assert.deepEqual((await request('session', 200)).people, [])
await request('admin', 401)
await request('access', 403, { method: 'POST', from: 'https://different.invalid' })
await request('access', 401, { method: 'POST', data: { scope: 'unair', secret: 'wrong-key' } })
const unair = await request('access', 200, { method: 'POST', data: { scope: 'unair', secret: secrets.unair } })
const its = await request('access', 200, { method: 'POST', data: { scope: 'its', secret: secrets.its } })
assert(unair.people.every(({ scope }) => scope === 'unair'))
unair.people.forEach(noStorageKeys)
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

const label = `Uji Soji ${Date.now()}`
const addSoji = async (name) => (await request('roster', 201, {
  method: 'POST', cookie: admin.cookie, data: { scope: 'unair', role: 'soji', name },
})).person
const person = await addSoji(`${label} Publik`)
const privateSoji = await addSoji(`${label} Privat`)
const koji = unair.people.find((p) => p.role === 'koji')
const detail = `${label} Jurusan Publik`
const privateDetail = `${label} Jurusan Privat`
await publicPhoto('bukan-uuid', 404)
await publicPhoto(person.id, 404)
absent(await campusPage('unair'), person.name, privateSoji.name, photoPath(person.id))

const square = await sharp({ create: { width: 80, height: 80, channels: 3, background: '#5522aa' } }).jpeg().toBuffer()
const nonSquare = await sharp(square).resize(60, 80, { fit: 'fill' }).jpeg().toBuffer()
const opaque = await sharp(square).ensureAlpha().png().toBuffer()
const alpha = await sharp({ create: { width: 80, height: 80, channels: 4, background: '#00000000' } })
  .composite([{
    input: { create: { width: 60, height: 60, channels: 3, background: '#5522aa' } },
    left: 8, top: 8,
  }]).png().toBuffer()

function upload(expected, cookie, id, data, mime, { publish, major = detail } = {}) {
  const form = new FormData()
  form.set('personId', id)
  form.set('detail', major)
  form.set('photo', new Blob([data], { type: mime }), 'photo')
  if (publish !== undefined) form.set('publishSoji', publish)
  return request('upload', expected, { method: 'POST', cookie, data: form })
}

const jpeg = { mime: 'image/jpeg', data: square }
const consent = { publish: 'true' }
await upload(404, its.cookie, person.id, square, jpeg.mime, consent)
await upload(400, unair.cookie, person.id, nonSquare, jpeg.mime, consent)
await upload(400, unair.cookie, koji.id, opaque, 'image/png')
await publicPhoto(person.id, 404)
const saved = await upload(201, unair.cookie, person.id, square, jpeg.mime, consent)
assert(saved.person.uploadedAt)
noStorageKeys(saved.person)
await upload(201, unair.cookie, privateSoji.id, square, jpeg.mime, { major: privateDetail })
await upload(201, unair.cookie, koji.id, alpha, 'image/png', consent)
await upload(409, unair.cookie, person.id, square, jpeg.mime, consent)
await request('roster', 409, { method: 'DELETE', cookie: admin.cookie, data: { id: person.id } })

const session = await request('session', 200, { cookie: unair.cookie })
assert.equal(session.people.find((p) => p.id === person.id).detail, detail)
await preview(401, undefined, privateSoji.id)
await preview(404, its.cookie, privateSoji.id)
await preview(401, unair.cookie, privateSoji.id, { admin: true })
await preview(200, unair.cookie, privateSoji.id, jpeg)
await preview(200, admin.cookie, privateSoji.id, { ...jpeg, admin: true })
const tracker = await request('admin', 200, { cookie: admin.cookie })
assert.equal(tracker.people.find((p) => p.id === person.id).uploadedAt, saved.person.uploadedAt)
tracker.people.forEach(noStorageKeys)

const publicPage = await campusPage('unair')
showsProfile(publicPage, person, detail)
absent(publicPage, privateSoji.name, privateDetail, photoPath(privateSoji.id), photoPath(koji.id),
  `photos/${privateSoji.id}/`, `photos/${koji.id}/`)
absent(await campusPage('its'), person.name, detail, photoPath(person.id), `photos/${person.id}/`)
await publicPhoto(privateSoji.id, 404)
await publicPhoto(koji.id, 404)
await assertPhoto(await publicPhoto(person.id, 200), jpeg.mime, jpeg.data)

const name = `${label} Diedit`
const editedDetail = `${label} Jurusan Diedit`
await request('roster', 200, {
  method: 'PATCH', cookie: admin.cookie, data: { id: person.id, name, detail: editedDetail },
})
const editedPage = await campusPage('unair')
showsProfile(editedPage, { id: person.id, name }, editedDetail)
absent(editedPage, person.name, detail)
await assertPhoto(await publicPhoto(person.id, 200), jpeg.mime, jpeg.data)

const removePhoto = (id) => request('upload', 200, { method: 'DELETE', cookie: admin.cookie, data: { id } })
const removeSoji = (id) => request('roster', 200, { method: 'DELETE', cookie: admin.cookie, data: { id } })
const cleared = await removePhoto(person.id)
assert.equal(cleared.person.uploadedAt, null)
await publicPhoto(person.id, 404)
await preview(404, unair.cookie, person.id)
absent(await campusPage('unair'), name, editedDetail, photoPath(person.id))

// A replacement must not inherit the original upload's consent.
await upload(201, unair.cookie, person.id, square, jpeg.mime, { publish: 'false', major: editedDetail })
await preview(200, unair.cookie, person.id, jpeg)
await publicPhoto(person.id, 404)
absent(await campusPage('unair'), name, editedDetail, photoPath(person.id))
await removePhoto(person.id)
await removeSoji(person.id)
await publicPhoto(person.id, 404)
await removePhoto(privateSoji.id)
await removeSoji(privateSoji.id)
await removePhoto(koji.id)
await request('admin-leave', 200, { method: 'POST', cookie: admin.cookie })
console.log('Photo portal smoke test passed (R2, scope isolation, validation, consent, edits, and deletion).')
