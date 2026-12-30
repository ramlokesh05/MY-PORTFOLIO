import { useLayoutEffect, useRef } from 'react'

export function PrintFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="filters">
      <defs>
        <filter id="dusk-print" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues=".05 .13 .32 .68 .96 1"/>
            <feFuncG type="table" tableValues=".03 .1 .14 .29 .57 .94"/>
            <feFuncB type="table" tableValues=".15 .35 .53 .47 .35 .78"/>
          </feComponentTransfer>
        </filter>
        {[['ink', 5.5], ['paper', 3.1], ['fine', 1.5]].map(([id, scale]) => (
          <filter key={id} id={id} x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="21" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale={scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
        <clipPath id="tube" clipPathUnits="objectBoundingBox">
          <path d="M.035,.018 Q.5,-.018 .965,.018 Q.982,.019 .984,.035 Q1.016,.5 .984,.965 Q.982,.981 .965,.982 Q.5,1.018 .035,.982 Q.018,.981 .016,.965 Q-.016,.5 .016,.035 Q.018,.019 .035,.018" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Headline({ text, as = 'h2', fill = false }) {
  const Tag = as
  const letters = useRef(null)
  useLayoutEffect(() => {
    const line = letters.current
    const resize = () => {
      const ratio = line.parentElement.clientWidth / line.offsetWidth
      line.style.setProperty('--fit', fill ? ratio : Math.min(1, ratio))
    }
    const observer = new ResizeObserver(resize)
    observer.observe(line)
    observer.observe(line.parentElement)
    resize()
    return () => observer.disconnect()
  }, [fill])

  return (
    <Tag className="headline" aria-label={text} data-reveal="">
      <span className="letters" aria-hidden="true" ref={letters}>
        {[...text.toUpperCase()].map((letter, i) =>
          <span className="letter" key={i} style={{ '--i': i }}>
            {as === 'h1' ? <span className="printed">{letter}</span> : letter}
          </span>
        )}
      </span>
    </Tag>
  )
}

export function SectionHeading({ number, title, children }) {
  return (
    <div className="grid heading label" data-reveal="">
      <span>/{number}</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}
