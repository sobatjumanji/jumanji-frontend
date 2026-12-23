import type { Order } from './orders'
import { site } from '@/lib/site'

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const ink = '#1a0f38'
const softInk = '#3a2a66'
const paper = '#fbf8ff'
const lavender = '#efe6ff'
const pearl = '#d3c2ff'
const violet = '#3a10a8'
const mint = '#9df0d4'

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char
))

type ReceiptOrder = Pick<Order, 'id' | 'buyer_name' | 'items' | 'total'> & { pickup_code: string }

export function renderReceipt(order: ReceiptOrder, url: string) {
  const intro = `Halo ${order.buyer_name}, pembayaran QRIS untuk pesanan merchandise Jumanji sudah kami terima.`
  const pickup = `Pesanan pre-order akan diambil di ${site.school}. Tunggu konfirmasi jadwal dari panitia. Tunjukkan QR ini saat pengambilan. Jika gambar tidak muncul, sebutkan kode pengambilan di bawah.`
  const privacy = 'Simpan email ini. Jangan bagikan kode pengambilan atau tautan pesananmu.'
  const help = 'Ada kendala? Hubungi panitia Jumanji dan siapkan nomor pesananmu.'
  const total = idr.format(order.total)
  const items = order.items.map((item) => ({
    title: `${item.quantity} × ${item.name}`,
    details: [item.options.join(' · '), item.contents.join(', ')].filter(Boolean).join(' — '),
    price: idr.format(item.quantity * item.unitPrice),
  }))

  const rows = items.map(({ title, details, price }) => `
    <tr>
      <td valign="top" style="padding:12px 8px 12px 0;border-top:1px solid ${pearl};font-size:15px;overflow-wrap:anywhere">
        <strong>${escapeHtml(title)}</strong>
        ${details ? `<br><span style="color:${softInk};font-size:13px">${escapeHtml(details)}</span>` : ''}
      </td>
      <td align="right" valign="top" style="padding:12px 0 12px 4px;border-top:1px solid ${pearl};font-size:15px;white-space:nowrap">
        ${escapeHtml(price)}
      </td>
    </tr>`).join('')

  return {
    TextPart: [
      'JUMANJI MERCHANDISE', 'Pembayaran berhasil', intro, `Nomor pesanan: ${order.id}`,
      ...items.map(({ title, details, price }) => `${title}${details ? ` (${details})` : ''} — ${price}`),
      `Total dibayar: ${total}`, 'Pengambilan merchandise', pickup,
      `Kode pengambilan: ${order.pickup_code}`, `Lacak pesanan: ${url}`, privacy, help,
    ].join('\n\n'),
    HTMLPart: `<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tanda terima Jumanji</title></head>
<body style="margin:0;padding:0;background-color:${lavender}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">Pembayaran berhasil. Kode pengambilan dan detail pesanan ada di sini.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${lavender}" style="background-color:${lavender};color:${ink};font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:16px;line-height:1.5">
    <tr><td align="center" style="padding:24px 14px 32px">
      <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px">
        <tr><td style="padding:0 4px 4px 0">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${paper}" style="background-color:${paper};border:2px solid ${ink};border-radius:20px;box-shadow:4px 4px 0 ${ink}">
            <tr><td bgcolor="${violet}" style="padding:26px 22px;background-color:${violet};background-image:linear-gradient(135deg,#5423d1,${violet} 63%,#57146b);border-radius:17px 17px 0 0;border-bottom:2px solid ${ink};color:#ffffff">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
                <td valign="middle">
                  <p style="margin:0;color:#ffffff;font-size:22px;font-weight:900;letter-spacing:2px">JUMANJI</p>
                  <p style="margin:1px 0 0;color:${lavender};font-size:11px;font-weight:bold;letter-spacing:2px">MERCHANDISE</p>
                </td>
                <td align="right" valign="middle" style="padding-left:8px;color:${pearl};font-size:38px;line-height:1"><span aria-hidden="true">✦</span></td>
              </tr></table>
            </td></tr>
            <tr><td style="padding:24px 22px">
              <span style="display:inline-block;padding:3px 10px;background-color:${mint};color:${ink};border:1px solid ${ink};border-radius:20px;font-size:11px;font-weight:bold;letter-spacing:1px">QRIS LUNAS</span>
              <h1 style="margin:12px 0 8px;color:${ink};font-family:'Bricolage Grotesque',Arial,sans-serif;font-size:32px;letter-spacing:-1px;line-height:1.08">Pembayaran berhasil!</h1>
              <p style="margin:0;color:${softInk};overflow-wrap:anywhere">${escapeHtml(intro)}</p>
            </td></tr>
            <tr><td align="center" bgcolor="${lavender}" style="padding:24px 16px;border-top:2px dashed ${pearl};border-bottom:2px dashed ${pearl};background-color:${lavender}">
              <p style="margin:0 0 6px;color:${violet};font-size:11px;font-weight:bold;letter-spacing:2px">TIKET PENGAMBILAN</p>
              <h2 style="margin:0 0 8px;font-family:'Bricolage Grotesque',Arial,sans-serif;font-size:22px;line-height:1.2">Ambil merch-mu</h2>
              <p style="margin:0 auto;max-width:330px;color:${softInk};font-size:14px">${pickup}</p>
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:16px auto"><tr>
                <td bgcolor="#ffffff" style="background-color:#ffffff;border:2px solid ${ink};border-radius:12px;padding:4px;box-shadow:3px 3px 0 ${ink}">
                  <img src="cid:pickup.png" width="160" height="160" alt="QR pengambilan merchandise" style="display:block;width:160px;height:160px;border:0;color:${ink};font-size:14px">
                </td>
              </tr></table>
              <p style="margin:0;color:${softInk};font-size:11px;font-weight:bold;letter-spacing:1px">KODE PENGAMBILAN</p>
              <p style="margin:3px 0 0;color:${ink};font-family:Consolas,'Courier New',monospace;font-size:24px;font-weight:bold;letter-spacing:3px">${escapeHtml(order.pickup_code)}</p>
            </td></tr>
            <tr><td style="padding:24px 22px 28px">
              <h2 style="margin:0 0 8px;font-family:'Bricolage Grotesque',Arial,sans-serif;font-size:22px;line-height:1.2">Ringkasan pesanan</h2>
              <p style="margin:0 0 16px;color:${softInk};font-size:13px">Nomor pesanan<br><span style="font-family:Consolas,'Courier New',monospace;word-break:break-all;overflow-wrap:anywhere">${escapeHtml(order.id)}</span></p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${rows}
                <tr>
                  <td style="padding:12px 8px 0 0;border-top:2px dashed ${pearl};font-weight:bold">Total dibayar</td>
                  <td align="right" style="padding:12px 0 0 4px;border-top:2px dashed ${pearl};font-weight:bold;white-space:nowrap">${escapeHtml(total)}</td>
                </tr>
              </table>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px"><tr>
                <td bgcolor="${violet}" style="background-color:${violet};border:2px solid ${ink};border-radius:24px;box-shadow:3px 3px 0 ${ink};mso-padding-alt:11px 19px">
                  <a href="${escapeHtml(url)}" style="display:inline-block;padding:11px 19px;mso-padding-alt:0;color:#ffffff;font-size:15px;font-weight:bold;text-decoration:none">Lacak pesanan <span aria-hidden="true">→</span></a>
                </td>
              </tr></table>
            </td></tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding:20px 12px 0;color:${softInk};font-size:13px">
          <p style="margin:0 0 6px">${privacy}</p>
          <p style="margin:0">${help}</p>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`,
  }
}
