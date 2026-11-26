import Image from 'next/image'

export function DeerMascot({ className }: { className?: string; interactive?: boolean }) {
  return (
    <Image
      src="/brand/jumanji-mascot.webp"
      alt="Rusa berbusana astronaut, maskot resmi Jumanji"
      width={451}
      height={1000}
      loading="eager"
      unoptimized
      className={className}
    />
  )
}
