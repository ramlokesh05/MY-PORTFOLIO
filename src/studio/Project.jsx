import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { media } from './media'

const number = n => String(n).padStart(2, '0')

function still(project, index) {
  return media(index === 0 ? project.image : project.image.replace('.webp', '-' + index + '.webp'))
}

function Title({ text, cover }) {
  const split = cover ? text.indexOf(' ') : text.lastIndexOf(' ')
  return (
    <h2 className={cover ? 'cover-title' : 'feature-title'}>
      {split < 0 ? text : <>{text.slice(0, split)}{' '}<em>{text.slice(split + 1)}</em></>}
    </h2>
  )
}

function ProjectNotes({ project }) {
  return (
    <div className="project-notes">
      <p className="work-kicker">{project.title}</p>
      <h2>Technical <em>details</em></h2>
      <p className="project-intro">{project.subtitle}</p>
      {project.bullets && <ul>{project.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
      <p className="tech-list">{project.tags.join('  /  ')}</p>
    </div>
  )
}

export function Project({ project, position, total }) {
  // The overview is frame zero. Keep one outgoing still behind the incoming
  // one so decoding a large image never leaves the stage blank.
  const count = project.features.length
  const [{ index, previous, direction }, setFrame] = useState({index: 0, previous: null, direction: 1})
  const [notes, setNotes] = useState(false)
  const gesture = useRef(null)
  const stage = useRef(null)
  const track = useRef(null)
  const feature = project.features[index - 1]
  const captionId = project.id + '-caption'
  const items = ['Overview', ...project.features.map(item => item.label)]

  function alignStage() {
    const rect = stage.current.getBoundingClientRect()
    if (Math.abs(rect.top) < 5 || rect.height > innerHeight + 5) return
    stage.current.scrollIntoView({
      block:'start', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function select(next, sign) {
    alignStage()
    setNotes(false)
    setFrame(frame => next === frame.index ? frame : {
      index: next, previous: frame.index, direction: sign ?? Math.sign(next - frame.index),
    })
  }

  function step(sign) {
    select((index + sign + items.length) % items.length, sign)
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'Escape') {
      setNotes(false)
      return
    }
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    const sign = event.key === 'ArrowRight' ? 1 : -1
    const next = (index + sign + items.length) % items.length
    select(next, sign)
    if (track.current.contains(event.target)) track.current.children[next].focus({preventScroll:true})
  }

  function onPointerDown(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a,button')) return
    if (event.pointerType === 'mouse' && event.target.closest('.work-copy')) return
    gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerUp(event) {
    const from = gesture.current
    gesture.current = null
    if (!from || event.pointerId !== from.id) return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
  }

  return (
    <article ref={stage} className="project" id={project.id} aria-label={project.title} aria-roledescription="carousel" tabIndex={-1}
      style={{ '--accent': project.color, '--direction': direction }}
      onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onPointerCancel={() => { gesture.current = null }}>
      <div className="work-stage" aria-hidden="true">
        {previous !== null && <img key={'previous-' + previous} src={still(project,previous)} className="work-still outgoing"
          alt="" draggable="false" />}
        <img key={index} className={'work-still ' + (previous === null ? 'cover' : 'incoming')}
          src={still(project,index)} alt="" draggable="false" loading={previous === null ? 'lazy' : 'eager'}
          decoding="async" onLoad={event => event.currentTarget.classList.add('ready')} />
      </div>
      <div className="work-header">
        <p><span>{number(position)} / {number(total)}</span> Selected work</p>
        <div className="work-links">
          {project.github && <a className="tape" href={project.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a>}
          {project.live && <a className="tape" href={project.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight /></a>}
          <button className="notes-toggle" onClick={() => { alignStage(); setNotes(!notes) }} aria-expanded={notes} aria-controls={captionId}>
            {notes ? 'Close' : 'Details'} <Plus />
          </button>
        </div>
      </div>
      <div className="work-body" id={captionId}>
        <div className="work-copy" aria-live="polite" aria-atomic="true">
          <div key={notes ? 'notes' : index} className="work-caption">
            {notes ? <ProjectNotes project={project} /> :
              <>
                <p className="work-kicker">
                  {feature ? <>{project.title} <span>{number(index)} / {number(count)}</span></> : project.status || project.subtitle}
                </p>
                <Title text={feature?.title ?? project.title} cover={!feature} />
                <p className="project-intro">{feature?.description ?? project.description}</p>
              </>
            }
          </div>
        </div>
        <button className="advance" onClick={() => notes ? setNotes(false) : step(1)} aria-controls={captionId}>
          {notes ? 'Back to project' : !feature ? 'Explore features' : index === count ? 'Back to overview' :
            <>Next <span>{items[index + 1]}</span></>}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <div className="work-navigation">
        <div ref={track} role="group" aria-label={project.title + ' features'} className="work-track">
          {items.map((label, i) =>
            <button key={label} onClick={() => select(i)} aria-current={index === i ? 'step' : undefined}
              aria-label={label} aria-controls={captionId}>
              {i > 0 && <span>{number(i)}</span>}<b>{label}</b>
            </button>
          )}
        </div>
        <div className="work-arrows">
          <button aria-label="Previous slide" onClick={() => step(-1)} aria-controls={captionId}><ArrowLeft /></button>
          <button aria-label="Next slide" onClick={() => step(1)} aria-controls={captionId}><ArrowRight /></button>
        </div>
      </div>
    </article>
  )
}
