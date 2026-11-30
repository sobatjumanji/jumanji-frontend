import { checkBotId } from 'botid/server'

export const botBlockedMessage = 'Permintaan tidak dapat diverifikasi. Muat ulang halaman dan coba lagi.'

export async function isBlockedBot() {
  if (!process.env.VERCEL) return false
  const verification = await checkBotId()
  return verification.isBot
}
