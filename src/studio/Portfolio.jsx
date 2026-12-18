import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { aboutData, profileData as profile, projectsData } from '../data/portfolioData'
import Fabric from './Fabric'
import { media } from './media'
import { PrintFilters, Headline, SectionHeading } from './Type'
import { Project, ProjectViewer } from './Project'
import { Education, Skills, Certifications } from './Background'
import Cursor from './Cursor'
import { Launch, Sound } from './Experience'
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
    const biography = document.querySelector('.manifesto')
    const images = [...document.querySelectorAll('.portrait,.school-photo,.preview')]
    const scroll = () => {
      link.hidden = contact.getBoundingClientRect().top < innerHeight * .55 ||
        (innerWidth < 1024 && scrollY > innerHeight * .75)
      if (reduced) return
      if (scrollY < innerHeight * 1.15) hero.style.setProperty('--offset', scrollY * .24 + 'px')
      const bio = biography.getBoundingClientRect()
      if (bio.top<innerHeight && bio.bottom>0) {
        biography.style.setProperty('--read', Math.min(1, Math.max(0, (innerHeight*.93-bio.top)/(bio.height+.19*innerHeight))))
      }
      for (const image of images) {
        const rect = image.getBoundingClientRect()
        if(rect.top<innerHeight && rect.bottom>0) {
          const distance = (rect.top + rect.height/2 - innerHeight/2)/(innerHeight+rect.height)
          image.style.setProperty('--distance',distance)
          image.style.setProperty('--crop', Math.abs(distance))
        }
      }
      for (const project of projects) {
        const { top, height } = project.getBoundingClientRect()
        if (top < innerHeight && top > -height) {
          project.style.setProperty('--pan', -top * .22 + 'px')
          project.style.setProperty('--depth', Math.abs(top / height))
          project.style.setProperty('--drift', Math.abs(top) * .055 + 'px')
        }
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

function Intro() {
  const [alternate, setAlternate] = useState(false)
  return (
    <header id="intro" className="intro label">
      <div className="grid mast">
        <button className="ignition" aria-label="Switch hero colors" title="Switch hero colors"
          aria-pressed={alternate} onClick={() => setAlternate(value => !value)}>
          <img className="mark" src={media('./studio/velocity.svg')} alt="" />
        </button>
        <p className="bio">{profile.role} · India</p>
      </div>
      <div className="wordmark">
        <Headline as="h1" text={profile.name} fill />
      </div>
      <div className="edges">
        <a className="tape" href="#about">(Scroll)</a>
        <a className="reel-link tape" href="#showreel">▶ Showreel</a>
        <span>/01</span>
      </div>
    </header>
  )
}

function About() {
  const [intro, ...focus] = aboutData.paragraphs
  return (
    <>
      <section className="about" id="about">
        <SectionHeading title="About me" number="02">Cloud architecture,<br />DevOps &amp; backend APIs.</SectionHeading>
        <p className="manifesto large" style={{'--words': intro.split(' ').length}}>
          {intro.split(' ').map((word, i) =>
            <span key={i} style={{ '--i': i }}>{word} </span>
          )}
        </p>
      </section>
      <section className="focus">
        <div className="grid" data-reveal="">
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
      <Launch reduced={reduced} />
      <Sound />
      {!reduced && <Cursor />}
      <a href="#contact" className="start tape label">Start a project</a>
      <main>
        <div className="opening">
          <Fabric reduced={reduced} />
          <Intro />
          <About />
          <ReelPreview reduced={reduced} onPlay={() => setPanel({ type: 'reel', title: 'Showreel' })} />
        </div>
        <Education />
        <Skills open={setPanel} />
        <section id="projects" aria-label="Selected projects">
          {projectsData.map(project => <Project project={project} key={project.id} open={setPanel} />)}
        </section>
        <Certifications open={setPanel} />
      </main>
      <Contact open={setPanel} />
      {panel && <Overlay panel={panel} dismiss={() => setPanel(null)} />}
    </>
  )
}
