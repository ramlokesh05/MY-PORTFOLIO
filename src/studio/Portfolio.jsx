import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { aboutData, profileData as profile, projectsData } from '../data/portfolioData'
import Fabric from './Fabric'
import { media } from './media'
import { PrintFilters, Headline, SectionHeading } from './Type'
import { Project } from './Project'
import { Education, Skills, Certifications } from './Background'
import Cursor from './Cursor'
import { Launch } from './Experience'
import { ReelPreview, ReelPlayer } from './Reel'
import { Contact, Message } from './Contact'

const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function useMotion() {
  const [reduced, setReduced] = useState(preference.matches)
  const scroller = useRef(null)
  useEffect(() => {
    const change = () => setReduced(preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const smooth = !reduced && new Lenis({ autoRaf: true, anchors: true, lerp: .105 })
    scroller.current = smooth
    let disposed = false
    const anchor = document.getElementById(location.hash.slice(1))
    if (anchor) document.fonts.ready.then(() => {
      if (disposed) return
      if (smooth) {
        smooth.resize()
        smooth.scrollTo(anchor, { immediate: true, force: true })
      } else anchor.scrollIntoView()
    })
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.classList.add('seen')
        else if (target.classList.contains('headline')) target.classList.remove('seen')
      }
    }, { rootMargin: '0px 0px -3% 0px' })
    document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el))
    const hero = document.querySelector('.intro')
    const home = document.querySelector('.home-mark')
    const projects = [...document.querySelectorAll('.project')]
    // Stagger lines that enter together. Group by their rendered baseline so
    // line breaks follow the actual font and viewport without splitting words.
    let lastLine = -Infinity
    const lines = new IntersectionObserver(entries => {
      const rows = new Map()
      for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
        if (!isIntersecting && rect.top >= 0) continue
        const y = Math.round(rect.top)
        if (!rows.has(y)) rows.set(y, [])
        rows.get(y).push(target)
        lines.unobserve(target)
      }
      const now = performance.now()
      for (const [y, words] of [...rows].sort(([a],[b]) => a-b)) {
        lastLine = y < 0 ? now : Math.min(now + 380, Math.max(now,lastLine + 74))
        words.forEach((word,i) => {
          word.style.setProperty('--wait', (lastLine-now+Math.min(i,9)*17)+'ms')
          word.classList.add('read')
        })
      }
    }, {rootMargin:'0px 0px -' + Math.round(innerHeight*.08) + 'px 0px'})
    document.querySelectorAll('.manifesto span').forEach(word => lines.observe(word))
    const images = [...document.querySelectorAll('.school-photo,.preview,.portrait')]
    const scroll = () => {
      if (reduced) return
      // Read geometry together before any style changes can invalidate it.
      const imageRects = images.map(image => image.getBoundingClientRect())
      const projectRects = projects.map(project => project.getBoundingClientRect())
      home.classList.toggle('compact', scrollY > innerHeight * .4)
      if (scrollY < innerHeight * 1.15) hero.style.setProperty('--offset', scrollY * .24 + 'px')
      for (const [i, image] of images.entries()) {
        const rect = imageRects[i]
        if(rect.top<innerHeight && rect.bottom>0) {
          const distance = (rect.top + rect.height/2 - innerHeight/2)/(innerHeight+rect.height)
          image.style.setProperty('--distance',distance)
          image.style.setProperty('--crop', Math.abs(distance))
        }
      }
      for (const [i, project] of projects.entries()) {
        const { top, height } = projectRects[i]
        project.classList.toggle('in-view', top < innerHeight && top > -height)
        if (top < innerHeight && top > -height) {
          project.style.setProperty('--pan', -top * .105 + 'px')
          project.style.setProperty('--depth', Math.abs(top / height))
        }
      }
    }
    scroll()
    window.addEventListener('scroll', scroll)
    window.addEventListener('resize', scroll)
    return () => {
      disposed = true
      scroller.current = null
      if (smooth) smooth.destroy()
      reveal.disconnect()
      lines.disconnect()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [reduced])
  function resetScroll() {
    if (scroller.current) scroller.current.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return { reduced, resetScroll }
}

function Intro() {
  return (
    <header id="intro" className="intro label">
      <div className="grid mast">
        <p className="bio">{profile.role} · India</p>
      </div>
      <div className="wordmark">
        <Headline as="h1" text={profile.name} fill />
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
        <p className="manifesto large">
          {intro.split(' ').map((word, i) =>
            <span key={i} className={/^(Cloud|Architecture,|DevOps)$/.test(word) ? "emphasis" : undefined}><b>{word}</b> </span>
          )}
        </p>
        <figure className="portrait" data-reveal="">
          <img loading="lazy" src={media(profile.avatar)} alt="Ram Lokesh on the campus steps" />
          <img loading="lazy" src={media(profile.avatar)} alt="" className="print-layer" />
          <figcaption className="edges label">
            <span>{profile.fullName}<br />{profile.role}</span>
            <a href={media(profile.resumeUrl)} target="_blank" rel="noreferrer" className="tape">View résumé</a>
          </figcaption>
        </figure>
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
      {panel.type === 'reel' && <ReelPlayer />}
      {panel.type === 'contact' && <Message topic={panel.title} />}
      {panel.content}
    </dialog>
  )
}

export default function Portfolio() {
  const [panel, setPanel] = useState(null)
  const { reduced, resetScroll } = useMotion()
  return (
    <>
      <PrintFilters />
      <Fabric reduced={reduced} />
      <Launch reduced={reduced} resetScroll={resetScroll} />
      <a href="#intro" className="home-mark" aria-label="Ram Lokesh — Home">
        <img src={media('./studio/rl.svg')} alt="" />
      </a>
      {!reduced && <Cursor />}
      <main>
        <div className="opening">
          <Intro />
          <About />
          <ReelPreview reduced={reduced} onPlay={() => setPanel({ type: 'reel', title: 'Showreel' })} />
        </div>
        <Education />
        <Skills open={setPanel} />
        <section id="projects" aria-label="Selected projects">
          {projectsData.map((project, i) => (
            <Project project={project} key={project.id} position={i+1} total={projectsData.length} />
          ))}
        </section>
        <Certifications open={setPanel} />
      </main>
      <Contact open={setPanel} />
      {panel && <Overlay panel={panel} dismiss={() => setPanel(null)} />}
    </>
  )
}
