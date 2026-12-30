import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { media } from './media'
import Orbit from './Orbit'

function enabled() {
  try { return localStorage.getItem('rl-effects') !== 'off' } catch { return true }
}

// A small pool allows a second key press to sound before the first decays.
function useEffects(sound, intro) {
  useEffect(() => {
    if (!sound) return
    const taps = Array.from({length: 3}, () => {
      const tap = new Audio(media('./studio/press.wav'))
      tap.volume = .58
      return tap
    })
    let index = 0
    const play = event => {
      if (!event.target.closest('a,button,summary') || event.target.closest('.launch,.sound-deck')) return
      const tap = taps[index++ % taps.length]
      tap.currentTime = 0
      tap.play().catch(() => {})
    }
    document.addEventListener('click', play, true)
    return () => {
      document.removeEventListener('click', play, true)
      taps.forEach(tap => tap.pause())
    }
  }, [sound])

  useEffect(() => {
    const recording = intro.current
    if (!sound) recording.pause()
  }, [sound,intro])
}

export function Launch({ reduced, resetScroll }) {
  const [run, setRun] = useState(() => !reduced && !location.hash && scrollY < 2 ? 1 : 0)
  const [sound, setSound] = useState(enabled)
  const intro = useRef(null)
  useEffects(sound, intro)
  function replay() {
    const audio = intro.current
    audio.currentTime = 0
    audio.volume = .69
    // Autoplay policies can block the first sound. Replay is always a gesture.
    audio.play().catch(() => {})
  }
  useEffect(() => {
    if (!run || reduced) return
    const audio = intro.current
    if (enabled() && audio.paused) replay()
    const skip = event => {
      if (event.type !== 'keydown' || ['Escape','Tab','Enter',' '].includes(event.key)) {
        setRun(0)
        audio.pause()
      }
    }
    const timer = setTimeout(() => setRun(0), 2660)
    window.addEventListener('keydown', skip)
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchmove', skip, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
    }
  }, [run, reduced])

  function toggle() {
    try { localStorage.setItem('rl-effects', sound ? 'off' : 'on') } catch { /* in-memory only */ }
    if (!sound) {
      const tap = new Audio(media('./studio/press.wav'))
      tap.volume = .58
      tap.play().catch(() => {})
    }
    setSound(!sound)
  }

  function restart() {
    resetScroll()
    if (sound) replay()
    setRun(n => n + 1)
  }

  return (
    <>
      <audio preload="auto" ref={intro} src={media('./studio/arrival.wav')} />
      <div className="sound-deck">
        <button onClick={toggle} aria-label="Sound effects" aria-pressed={sound} title={sound ? 'Mute effects' : 'Enable effects'}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        {!reduced && <button aria-label="Replay introduction" title="Replay introduction"
          onClick={restart}><RotateCcw /></button>}
      </div>
      {!!run && !reduced &&
        <button className="launch label" key={run} aria-label="Skip introduction"
          onClick={() => { intro.current.pause(); setRun(0) }}>
          <Orbit opening />
          <span className="flare" aria-hidden="true" />
          <span className="skip">Skip ↗</span>
        </button>}
    </>
  )
}
