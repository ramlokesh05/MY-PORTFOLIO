import { useEffect, useRef, useState } from 'react'
import { profileData, projectsData } from '../data/portfolioData'
import { media } from './media'

const shots = [
  { image: './studio/sunset.avif', title: profileData.name },
  { image: './studio/earth.jpg', title: profileData.role },
  ...projectsData,
  { image: profileData.avatar, title: profileData.name },
]
const duration = 3
const length = shots.length * duration

function Montage({ position, playing }) {
  const index = Math.min(Math.floor(position / duration), shots.length - 1)
  const shot = shots[index]
  return (
    <div key={index} className="montage" style={{ animationPlayState: playing ? 'running' : 'paused' }}>
      <img src={media(shot.image)} alt="" />
      <span>{shot.title}</span>
    </div>
  )
}

export function ReelPreview({ onPlay, reduced }) {
  const preview = useRef(null)
  const [shot, setShot] = useState(0)
  useEffect(() => {
    if (reduced) return
    let timer
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = setInterval(() => setShot(i => (i + 1) % shots.length), 3000)
    })
    observer.observe(preview.current)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [reduced])
  function follow(event) {
    if (reduced || event.pointerType === 'touch') return
    const target = event.currentTarget
    const rect = target.getBoundingClientRect()
    target.style.setProperty('--x', (event.clientX - rect.x) + 'px')
    target.style.setProperty('--y', (event.clientY - rect.y) + 'px')
  }
  return (
    <div className="grid reel-row">
      <h3 className="label">Showreel<br />(2023 — 2027)</h3>
      <button className="preview" ref={preview} onClick={onPlay} onPointerMove={follow}
        aria-label="Play full showreel">
        <div className="tube" aria-hidden="true">
          <Montage position={shot * duration} playing={!reduced} />
        </div>
        <span className="play">Play full Showreel</span>
      </button>
    </div>
  )
}

export function ReelPlayer() {
  const [playing, setPlaying] = useState(true)
  const [position, setPosition] = useState(0)
  const ended = position >= length
  useEffect(() => {
    if (!playing || ended) return
    const timer = setInterval(() => {
      setPosition(previous => Math.min(length, previous + .1))
    }, 100)
    return () => clearInterval(timer)
  }, [playing, ended])

  function toggle() {
    if (ended) {
      setPosition(0)
      setPlaying(true)
    } else setPlaying(!playing)
  }
  const action = ended ? 'Replay' : playing ? 'Pause' : 'Play'
  return (
    <div className="player">
      <button onClick={toggle} aria-label={action + ' showreel'}>
        <Montage position={position} playing={playing && !ended} />
      </button>
      <div className="controls label">
        <button className="tape" onClick={toggle}>{action}</button>
        <input type="range" min="0" step="0.1" max={length} value={position}
          aria-label="Showreel position" onChange={event => setPosition(+event.target.value)} />
        <span>{Math.floor(position)} / {length}s</span>
      </div>
    </div>
  )
}
