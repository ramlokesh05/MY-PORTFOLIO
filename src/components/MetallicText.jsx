export function FoilFilters() {
  return null
}

export default function MetallicText({
  text,
  variant = 'silver',
  className = '',
}) {
  const isGold = variant === 'gold'
  const foilClass = isGold ? 'metal-gold' : 'metal-silver'

  return (
    <span
      className={`inline-block select-text px-[0.1em] -mx-[0.06em] py-[0.12em] -my-[0.12em] ${foilClass} ${className}`}
      style={{
        fontFamily: '"Great Vibes", "Italianno", cursive',
        fontStyle: 'normal',
        fontWeight: 400,
        letterSpacing: '0.01em',
        lineHeight: 1.18,
      }}
    >
      {text}
    </span>
  )
}
