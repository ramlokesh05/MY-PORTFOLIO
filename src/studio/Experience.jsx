import { useEffect, useRef, useState } from 'react'
import { media } from './media'
import { projectsData, profileData } from '../data/portfolioData'

export function Launch({ reduced }) {
  const shell = useRef(null)
  const [show, setShow] = useState(() => !reduced && !location.hash && scrollY < 2)

  useEffect(() => {
    if (!show || reduced) return
    const el = shell.current
    const display = el.querySelector('output')
    const images = ['./studio/velocity.svg', projectsData[0].image].map(path => {
      const image = new Image()
      image.src = media(path)
      return image.decode()
    })
    let assets = 0, frame, exit
    for (const asset of [...images, document.fonts.ready]) {
      const done = () => { assets++ }
      asset.then(done,done)
    }
    const start = performance.now()
    function tick(now) {
      const elapsed = Math.max(0,now-start)
      const progress = Math.min(1, Math.max(elapsed/2950, Math.min(.66 + assets*.115, elapsed/1830)))
      const amount = Math.round(progress * 100)
      display.textContent = String(amount).padStart(3,'0')
      el.style.setProperty('--load', progress)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else {
        el.classList.add('released')
        exit = setTimeout(() => setShow(false), 820)
      }
    }
    frame = requestAnimationFrame(tick)
    const skip = e => {
      if(e.type !== 'keydown' || ['Escape','Tab','Enter',' '].includes(e.key)) setShow(false)
    }
    window.addEventListener('keydown',skip)
    window.addEventListener('wheel',skip)
    window.addEventListener('touchstart',skip)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(exit)
      window.removeEventListener('keydown',skip)
      window.removeEventListener('wheel',skip)
      window.removeEventListener('touchstart',skip)
    }
  },[show,reduced])

  if (!show || reduced) return null
  return (
    <button ref={shell} className="launch label" aria-label="Skip introduction" onClick={() => setShow(false)}>
      <span className="launch-top">{profileData.name} <span>Portfolio / 2026</span></span>
      <span className="dial" aria-hidden="true">
        <span className="ticks" />
        <span className="orbit" />
        <img src={media('./studio/velocity.svg')} alt="" />
        <output aria-hidden="true">000</output>
      </span>
      <span className="launch-bottom"><span>Loading</span><i /><span>Skip ↗</span></span>
    </button>
  )
}

// Synthesized transients keep the UI responsive without downloading audio clips.
function cue(ctx, kind) {
  const now = ctx.currentTime
  const sweep = kind === 'page'
  const notes = {
    page: [[174,53,.38,.042]],
    press: [[540,224,.10,.047],[1220,720,.065,.02]],
    hover: [[1110,780,.043,.014]],
    on: [[392,392,.24,.045],[587,587,.32,.035],[784,784,.37,.022]],
  }
  notes[kind].forEach(([hz,end,length,level],i) => {
    const at = now + (kind === 'on' ? .07*i : 0)
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = sweep ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(hz,at)
    osc.frequency.exponentialRampToValueAtTime(end,at+length)
    amp.gain.setValueAtTime(.0001,at)
    amp.gain.exponentialRampToValueAtTime(level, at + (sweep ? .065 : .004))
    amp.gain.exponentialRampToValueAtTime(.0001,at+length)
    osc.connect(amp).connect(ctx.destination)
    osc.start(at)
    osc.stop(at+length+.01)
  })
}

export function Sound() {
  const audio = useRef(null)
  const [on,setOn] = useState(false)
  useEffect(() => () => { audio.current?.close() },[])
  useEffect(() => {
    if (!on) return
    let last = 0
    function play(event) {
      const button = event.target.closest('button, a, summary')
      if (!button || button.closest('.sound, .panel-reel')) return
      const hover = event.type === 'pointerover'
      if (hover && (button.contains(event.relatedTarget) || performance.now()-last < 115)) return
      last = performance.now()
      cue(audio.current,hover?'hover':'press')
    }
    let lastPage = performance.now()
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e=>e.isIntersecting) && performance.now() - lastPage > 580) {
        lastPage = performance.now()
        cue(audio.current,'page')
      }
    }, {rootMargin: `-${Math.round(innerHeight * .35)}px 0px`})
    document.querySelectorAll('.intro, #about, #education, #showreel, #skills, .project, #certifications, footer').forEach(el=>observer.observe(el))
    document.addEventListener('pointerover',play)
    document.addEventListener('click',play)
    return () => {
      observer.disconnect()
      document.removeEventListener('pointerover',play)
      document.removeEventListener('click',play)
    }
  },[on])
  function toggle() {
    if (!audio.current) audio.current = new AudioContext()
    if (on) audio.current.suspend()
    else {
      audio.current.resume()
      cue(audio.current,'on')
    }
    setOn(!on)
  }
  return (
    <button className="sound label" aria-pressed={on} aria-label="Sound effects" onClick={toggle}>
      <span aria-hidden="true"><i /><i /><i /><i /><i /></span> SFX {on ? 'on' : 'off'}
    </button>
  )
}
