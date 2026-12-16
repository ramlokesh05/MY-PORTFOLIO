import { useEffect, useState } from 'react'

export function SvgTextFilters() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <defs>
        <filter id="text-distort-sm">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.08"
            numOctaves="2"
            result="noise1"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise1"
            scale="0.6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="disp1"
          />
          <feGaussianBlur in="disp1" stdDeviation="0.3" result="blur1" />
          <feColorMatrix
            in="blur1"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -2"
            result="sharp1"
          />
          <feComposite
            in="sharp1"
            in2="SourceGraphic"
            operator="over"
            result="comp1"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="1.8"
            numOctaves="2"
            result="noise2"
          />
          <feDisplacementMap
            in="comp1"
            in2="noise2"
            scale="0.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter id="text-distort-md">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.04"
            numOctaves="2"
            result="noise1"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise1"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="disp1"
          />
          <feGaussianBlur in="disp1" stdDeviation="0.6" result="blur1" />
          <feColorMatrix
            in="blur1"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -2"
            result="sharp1"
          />
          <feComposite
            in="sharp1"
            in2="SourceGraphic"
            operator="atop"
            result="comp1"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="1.2"
            numOctaves="2"
            result="noise2"
          />
          <feDisplacementMap
            in="comp1"
            in2="noise2"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter id="text-distort-lg">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.02"
            numOctaves="2"
            result="noise1"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise1"
            scale="2.3"
            xChannelSelector="R"
            yChannelSelector="G"
            result="disp1"
          />
          <feGaussianBlur in="disp1" stdDeviation="2" result="blur1" />
          <feColorMatrix
            in="blur1"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -2"
            result="sharp1"
          />
          <feComposite
            in="sharp1"
            in2="SourceGraphic"
            operator="atop"
            result="comp1"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="0.9"
            numOctaves="2"
            result="noise2"
          />
          <feDisplacementMap
            in="comp1"
            in2="noise2"
            scale="2.3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}

export function BrandMark({ className = 'w-[7.2rem] h-auto' }) {
  return (
    <svg
      viewBox="0 0 140 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ram Lokesh Studio Mark"
    >
      <rect
        x="4"
        y="4"
        width="132"
        height="140"
        stroke="#FFFFFF"
        strokeWidth="6"
      />
      <path
        d="M28 110V38H60C76 38 84 46 84 59C84 69 78 76 68 79L87 110H68L51 81H44V110H28ZM44 68H58C65 68 68 64 68 59C68 54 65 51 58 51H44V68Z"
        fill="#FFFFFF"
      />
      <path d="M96 38H112V96H126V110H96V38Z" fill="#FFFFFF" />
    </svg>
  )
}

export function ScotchLink({
  href,
  onClick,
  target,
  rel,
  download,
  className = '',
  children,
  ...props
}) {
  const handleAnchorClick = (e) => {
    if (onClick) {
      onClick(e)
      return
    }
    if (href && href.startsWith('#')) {
      e.preventDefault()
      const el = document.getElementById(href.slice(1))
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const content = (
    <>
      <span className="relative z-[1]">{children}</span>
      <span className="scotch-layer" aria-hidden="true">
        <span className="scotch" />
      </span>
    </>
  )

  if (!href) {
    return (
      <button
        type="button"
        onClick={handleAnchorClick}
        className={`scotch-link bg-transparent border-0 p-0 text-left ${className}`}
        {...props}
      >
        {content}
      </button>
    )
  }

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      download={download}
      onClick={handleAnchorClick}
      className={`scotch-link ${className}`}
      {...props}
    >
      {content}
    </a>
  )
}

export function Preloader({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    let rafId = 0
    const start = performance.now()
    const duration = 620

    const tick = (now) => {
      const elapsed = now - start
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setProgress(pct)
      if (pct < 100) {
        rafId = requestAnimationFrame(tick)
      } else {
        setClosing(true)
        setTimeout(() => {
          onDone?.()
        }, 280)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [onDone])

  return (
    <div
      className={`fixed inset-0 z-[2000] bg-black flex items-center justify-center pb-[2.3rem] pointer-events-none transition-opacity duration-300 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <span
        className="text-[1.2rem] leading-[1.7rem] text-white tabular-nums tracking-wider"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {progress}
      </span>
    </div>
  )
}

export function StartProjectCta() {
  return (
    <div className="fixed z-[100] bottom-[2.3rem] right-[1.4rem] lg:top-[2.3rem] lg:right-[2rem] lg:bottom-auto text-right uppercase text-white distort-sm">
      <ScotchLink href="#contact" className="p-meta">
        Start a project
      </ScotchLink>
    </div>
  )
}

export function MovingHeadline({ children, reverse = false, className = '' }) {
  const phrase = `${children}  •  ${children}  •  ${children}  •  ${children}  •  `

  return (
    <div
      className={`moving-headline ${reverse ? 'moving-headline--reverse' : ''} ${className}`}
      aria-label={children}
    >
      <div className="moving-headline__track" aria-hidden="true">
        <span>{phrase}</span>
        <span>{phrase}</span>
      </div>
    </div>
  )
}

export function MediaModal({
  open,
  onClose,
  title,
  subtitle,
  image,
  description,
  bullets,
  tags,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  downloadHref,
  downloadName,
}) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] bg-black text-white flex flex-col justify-between p-[2rem] overflow-y-auto"
      onClick={onClose}
    >
      {/* Top Modal Bar */}
      <div
        className="p-grid items-center pb-[2rem] border-b border-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="col-span-2 lg:col-span-4">
          <ScotchLink
            onClick={onClose}
            className="text-[1.3rem] leading-[1.1] uppercase text-white"
          >
            Back to site
          </ScotchLink>
        </div>
        <div className="hidden lg:block lg:col-span-5 text-[1.3rem] leading-[1.1] uppercase text-muted">
          {subtitle}
        </div>
        <div className="col-span-2 lg:col-span-3 flex justify-end gap-[2.4rem]">
          {primaryHref && (
            <ScotchLink
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[1.3rem] leading-[1.1] uppercase text-white"
            >
              {primaryLabel}
            </ScotchLink>
          )}
          {secondaryHref && (
            <ScotchLink
              href={secondaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[1.3rem] leading-[1.1] uppercase text-white"
            >
              {secondaryLabel}
            </ScotchLink>
          )}
          {downloadHref && (
            <ScotchLink
              href={downloadHref}
              download={downloadName}
              className="text-[1.3rem] leading-[1.1] uppercase text-white"
            >
              Download
            </ScotchLink>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div
        className="p-grid items-center my-auto py-[4rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="col-span-4 lg:col-span-7 mb-[3rem] lg:mb-0">
          <div className="bg-placeholder border border-hairline/60 overflow-hidden aspect-[16/10] flex items-center justify-center">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="col-span-4 lg:col-start-9 lg:col-span-4 space-y-[2.4rem]">
          <div>
            <p className="p-label text-muted mb-[0.8rem]">{subtitle}</p>
            <h3 className="text-[3.4rem] lg:text-[4.8rem] leading-[1] tracking-[-0.02em] font-bold uppercase">
              {title}
            </h3>
          </div>

          <p className="p-body text-white/90">{description}</p>

          {bullets && bullets.length > 0 && (
            <ul className="space-y-[0.8rem] border-t border-hairline pt-[2rem]">
              {bullets.map((b) => (
                <li key={b} className="text-[1.6rem] leading-[2rem] text-muted">
                  — {b}
                </li>
              ))}
            </ul>
          )}

          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-x-[1.6rem] gap-y-[0.6rem] pt-[1rem]">
              {tags.map((t) => (
                <span key={t} className="p-label text-white/80">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Hint */}
      <div
        className="flex justify-between items-center pt-[2rem] border-t border-hairline p-label text-muted"
        onClick={(e) => e.stopPropagation()}
      >
        <span>ESC TO CLOSE</span>
        <span>RAM LOKESH ARCHIVE</span>
      </div>
    </div>
  )
}
