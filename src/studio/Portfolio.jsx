import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { aboutData, profileData as profile, projectsData } from '../data/portfolioData'
import Fabric from './Fabric'
import { media } from './media'
import { PrintFilters, Headline, SectionHeading } from './Type'
import { Project, ProjectViewer } from './Project'
import { Background, Skills } from './Background'
import { ReelPreview, ReelPlayer } from './Reel'
import { Contact, Message } from './Contact'

const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function useMotion() {
  const [reduced, setReduced] = useState(preference.matches)
  useEffect(() => {
    const change = () => setReduced(preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const smooth = !reduced && new Lenis({ autoRaf: true, anchors: true, lerp: .105 })
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.classList.add('seen')
        else if (target.classList.contains('headline')) target.classList.remove('seen')
      }
    }, { rootMargin: '0px 0px -3% 0px' })
    document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el))
    const contact = document.querySelector('#contact')
    const link = document.querySelector('.start')
    const hero = document.querySelector('.intro')
    const projects = [...document.querySelectorAll('.project')]
    const scroll = () => {
      link.hidden = contact.getBoundingClientRect().top < innerHeight * .55
      if (reduced) return
      if (scrollY < innerHeight * 1.15) hero.style.setProperty('--offset', scrollY * .24 + 'px')
      for (const project of projects) {
        const { top, height } = project.getBoundingClientRect()
        if (top < innerHeight && top > -height) project.style.setProperty('--pan', -top * .13 + 'px')
      }
    }
    scroll()
    window.addEventListener('scroll', scroll)
    window.addEventListener('resize', scroll)
    return () => {
      if (smooth) smooth.destroy()
      reveal.disconnect()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [reduced])
  return reduced
}

function Intro({ reduced }) {
  const count = useRef(null)
  useEffect(() => {
    if (reduced || location.hash) return
    const element = count.current
    const start = performance.now()
    let frame
    function tick(now) {
      const progress = Math.min(1, (now - start) / 660)
      element.textContent = Math.round(100 * (1 - (1 - progress) ** 2))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else element.classList.add('done')
    }
    element.hidden = false
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  function distort(event) {
    if (reduced || event.pointerType === 'touch') return
    const line = event.currentTarget
    const bounds = line.getBoundingClientRect()
    const y = (event.clientY - bounds.y) / bounds.height - .5
    const x = (event.clientX - bounds.x) / bounds.width
    line.style.setProperty('--pointer', x * 100 + '%')
    const letters = line.querySelectorAll('.letter')
    letters.forEach((letter, i) => {
      const d = (i + .5) / letters.length - x
      const strength = Math.exp(-d * d * 65)
      letter.style.setProperty('--bend', y * strength * .24 + 'em')
      letter.style.setProperty('--tilt', d * strength * 54 + 'deg')
    })
  }

  return (
    <header id="intro" className="intro label">
      <div ref={count} aria-hidden="true" className="load" hidden>0</div>
      <div className="grid mast">
        <img className="mark" src={media('./studio/mark.png')} alt="" />
        <p className="name">{profile.name}<br />Studio</p>
        <div className="bio">
          <p>{profile.role}<br />From India</p>
          <p>Engineering cloud-native systems <br />with clarity, automation, and reliability.</p>
        </div>
      </div>
      <div className="wordmark" onPointerMove={distort}>
        <Headline as="h1" text={profile.name} fill />
      </div>
      <div className="edges">
        <a className="tape" href="#about">(Scroll)</a>
        <span>/01</span>
      </div>
    </header>
  )
}

function About({ open, reduced }) {
  const [intro, ...focus] = aboutData.paragraphs
  return (
    <>
      <section className="about" id="about">
        <SectionHeading title="About me" number="02">Cloud architecture,<br />DevOps &amp; backend APIs.</SectionHeading>
        <p className="manifesto large" data-reveal="">
          {intro.split(' ').map((word, i) =>
            <span key={i} style={{ '--i': i }}>{word} </span>
          )}
        </p>
        <ReelPreview reduced={reduced} onPlay={() => open({ type: 'reel', title: 'Showreel' })} />
      </section>
      <section className="focus">
        <div className="grid" data-reveal="">
          <span className="label">/03</span>
          <h2 className="label">Focus</h2>
          <div>{focus.map(p => <p key={p}>{p}</p>)}</div>
        </div>
        <div className="grid" data-reveal="">
          <h3 className="label">At a glance</h3>
          <dl>{profile.metrics.map(({ label, value }) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          )}</dl>
        </div>
      </section>
    </>
  )
}

function Overlay({ panel, dismiss }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog ref={dialog} aria-label={panel.title} data-lenis-prevent="" onCancel={dismiss}
      className={'overlay panel-' + panel.type}>
      <div className="bar label">
        <span>{panel.title}</span>
        <button className="tape" onClick={dismiss}>Close</button>
      </div>
      {panel.type === 'project' && <ProjectViewer {...panel} />}
      {panel.type === 'reel' && <ReelPlayer />}
      {panel.type === 'contact' && <Message />}
      {panel.content}
    </dialog>
  )
}

export default function Portfolio() {
  const [panel, setPanel] = useState(null)
  const reduced = useMotion()
  return (
    <>
      <PrintFilters />
      <a href="#contact" className="start tape label">Start a project</a>
      <main>
        <div className="opening">
          <Fabric reduced={reduced} />
          <Intro reduced={reduced} />
          <About open={setPanel} reduced={reduced} />
        </div>
        <section id="projects" aria-label="Selected projects">
          {projectsData.map(project => <Project project={project} key={project.id} open={setPanel} />)}
        </section>
        <Skills open={setPanel} />
        <Background open={setPanel} />
      </main>
      <Contact open={setPanel} />
      {panel && <Overlay panel={panel} dismiss={() => setPanel(null)} />}
    </>
  )
}
