import { Sparkle } from '@/components/ui/stickers'

const items = [
  '24 Kampus',
  '16 Januari 2027',
  'Raih Bintang',
  'Taklukkan Tantangan',
  'Gratis',
  'MAN 1 Jember',
]

function Row() {
  return (
    <div className="flex items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center">
          <span className="px-5 font-display text-[0.68rem] font-extrabold tracking-[0.18em] whitespace-nowrap text-ink uppercase sm:text-xs">
            {item}
          </span>
          <Sparkle className="h-3 w-3 shrink-0" color="#1A0F38" />
        </span>
      ))}
    </div>
  )
}

export function Ticker() {
  return (
    <div className="ticker-band relative z-10 my-6 -rotate-[1.1deg] overflow-hidden border-y-[3px] border-ink py-2.5">
      <div className="ticker">
        <div className="ticker__track">
          <Row />
          <div aria-hidden="true" className="flex">
            <Row />
          </div>
        </div>
      </div>
    </div>
  )
}
