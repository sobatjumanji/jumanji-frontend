'use client'

import { isPolaroidTemplate, type LocalCapture, type PolaroidTemplateId } from './types'

const DB_NAME = 'jumanji-momen-v1'
const DB_VERSION = 1
const STORE_NAME = 'captures'
const TEMPLATE_PREF_KEY = 'jumanji-momen-template'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'))
  })
}

function runTx<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then((db) => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode)
    const store = tx.objectStore(STORE_NAME)
    const request = work(store)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB operation failed'))
    tx.oncomplete = () => db.close()
    tx.onerror = () => db.close()
    tx.onabort = () => db.close()
  }))
}

export async function listCaptures(): Promise<LocalCapture[]> {
  try {
    const rows = await runTx<LocalCapture[]>('readonly', (store) => store.getAll())
    return rows.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  } catch {
    return []
  }
}

export async function saveCapture(capture: LocalCapture): Promise<void> {
  await runTx('readwrite', (store) => store.put(capture))
}

export async function updateCapture(
  id: string,
  patch: Partial<Pick<LocalCapture, 'swapped' | 'template' | 'caption' | 'uploadedMomentId'>>,
): Promise<LocalCapture | null> {
  const db = await openDb()
  try {
    return await new Promise<LocalCapture | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const getReq = store.get(id)
      getReq.onsuccess = () => {
        const current = getReq.result as LocalCapture | undefined
        if (!current) {
          resolve(null)
          return
        }
        const next: LocalCapture = { ...current, ...patch }
        const putReq = store.put(next)
        putReq.onsuccess = () => resolve(next)
        putReq.onerror = () => reject(putReq.error ?? new Error('Failed to update capture'))
      }
      getReq.onerror = () => reject(getReq.error ?? new Error('Failed to read capture'))
    })
  } finally {
    db.close()
  }
}

export async function deleteCapture(id: string): Promise<void> {
  await runTx('readwrite', (store) => store.delete(id))
}

export async function markCaptureUploaded(id: string, momentId: string): Promise<LocalCapture | null> {
  return updateCapture(id, { uploadedMomentId: momentId })
}

export function getPreferredTemplate(): PolaroidTemplateId {
  try {
    const raw = window.localStorage.getItem(TEMPLATE_PREF_KEY)
    return isPolaroidTemplate(raw) ? raw : 'classic'
  } catch {
    return 'classic'
  }
}

export function setPreferredTemplate(template: PolaroidTemplateId) {
  try {
    window.localStorage.setItem(TEMPLATE_PREF_KEY, template)
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}
