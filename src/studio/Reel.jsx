import { useEffect, useRef } from 'react'
import { media } from './media'

const reel = './studio/showreel.mp4'

export function ReelPreview({ onPlay, reduced }) {
  const preview = useRef(null)
  useEffect(() => {
    const video = preview.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduced) video.play().catch(() => {})
      else video.pause()
    }, { threshold: .1 })
    observer.observe(video)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [reduced])

  return (
    <section className="grid reel-row" id="showreel">
      <div>
        <h2 className="label">Showreel<br />2026 / 00:28</h2>
        <a className="tape label" href={media(reel)} download="Ram-Lokesh-Showreel.mp4">Download HD ↓</a>
      </div>
      <button className="preview" onClick={onPlay} aria-label="Play full showreel">
        <span className="tube">
          <video src={media(reel)} ref={preview} poster={media('./studio/mockups/forkline.webp')}
            muted loop playsInline preload="metadata" aria-hidden="true" />
        </span>
        <span className="play">▶ Play showreel</span>
      </button>
    </section>
  )
}

export function ReelPlayer() {
  return (
    <video className="player" controls autoPlay playsInline aria-label="Ram Lokesh 2026 showreel"
      poster={media('./studio/mockups/forkline.webp')} src={media(reel)} />
  )
}
