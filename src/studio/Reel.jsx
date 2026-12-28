import { useEffect, useRef } from 'react'
import { media } from './media'

const reel = './studio/showreel.mp4'

export function ReelPreview({ onPlay, reduced }) {
  const preview = useRef(null)
  useEffect(() => {
    const video = preview.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduced && !document.querySelector('dialog[open]')) video.play().catch(() => {})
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
        <h2 className="label">Showreel<br />2026 / 00:40</h2>
        <a className="tape label" href={media(reel)} download="Ram-Lokesh-Showreel.mp4">Download HD ↓</a>
      </div>
      <button className="preview" onClick={onPlay} aria-label="Play full showreel">
        <span className="tube crt">
          <video src={media(reel)} ref={preview} poster={media('./studio/domino.jpg')}
            muted loop playsInline preload="metadata" aria-hidden="true" />
          <span className="signal" aria-hidden="true"><b>RL &nbsp; / &nbsp; PLAY ▸</b><b>SP &nbsp; 00:00:40</b></span>
        </span>
        <span className="play">Play full showreel</span>
      </button>
    </section>
  )
}

export function ReelPlayer() {
  useEffect(() => {
    const preview = document.querySelector('.preview video')
    const resume = preview && !preview.paused
    preview?.pause()
    return () => { if (resume) preview.play().catch(() => {}) }
  }, [])
  return (
    <div className="cinema">
      <video className="player" src={media(reel)} autoPlay playsInline controls
        aria-label="Domino, a portfolio film by Ram Lokesh" />
    </div>
  )
}
