'use server'

import { registrationLimits } from './registration-fields'
import { appendRegistration } from './server/sheets'

export async function registerForWebinar(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const nama = formData.get('nama')
  const instansi = formData.get('instansi')

  if (
    typeof nama !== 'string' || !nama.trim() || nama.trim().length > registrationLimits.nama ||
    typeof instansi !== 'string' || !instansi.trim() || instansi.trim().length > registrationLimits.instansi
  ) {
    return { ok: false, message: 'Isi nama dan instansi dengan benar.' }
  }

  try {
    const saved = await appendRegistration(nama.trim(), instansi.trim())
    if (!saved) {
      return { ok: false, message: 'Pendaftaran belum tersedia. Silakan coba lagi nanti.' }
    }
    return { ok: true, message: 'Pendaftaran berhasil! Sampai jumpa di Webinar Jumanji 3.0.' }
  } catch (error) {
    console.error('Webinar registration failed:', error instanceof Error ? error.message : 'Unknown error')
    return { ok: false, message: 'Pendaftaran belum berhasil disimpan. Silakan coba lagi.' }
  }
}
