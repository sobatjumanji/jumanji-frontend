const mascotSrc = '/brand/jumanji-mascot.webp'
const mascotSrcSet = [144, 224, 320]
  .map((width) => `/brand/jumanji-mascot-${width}.webp ${width}w`)
  .concat(`${mascotSrc} 451w`)
  .join(', ')

export function DeerMascot({
  className,
  sizes = '210px',
}: {
  className?: string
  sizes?: string
  interactive?: boolean
}) {
  return (
    <img
      src={mascotSrc}
      srcSet={mascotSrcSet}
      sizes={sizes}
      alt="Rusa berbusana astronaut, maskot resmi Jumanji"
      width={451}
      height={1000}
      fetchPriority="high"
      className={className}
    />
  )
}
