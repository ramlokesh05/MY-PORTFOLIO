import { useEffect, useState } from 'react'
import { Headline } from './Type'
import { media } from './media'

function mockup(project, index) {
  return media(project.image.replace('.webp', '-' + (index+1) + '.webp'))
}

function FeatureArt({ project, index }) {
  return <img alt={project.title + ' — ' + project.features[index][0] + ' UI concept'}
    loading="lazy" decoding="async" className="feature-art" src={mockup(project,index)} />
}

export function Project({ project, open }) {
  const [preview, setPreview] = useState(null)
  const show = index => open({ type: 'project', title: project.title, project, index })
  return (
    <article className="project" id={project.id} aria-label={project.title} style={{ '--accent': project.color }}>
      <img src={media(project.image)} loading="lazy" alt="" className="backdrop" />
      {preview !== null && <img className="backdrop inspect" key={preview} alt="" src={mockup(project,preview)} />}
      <div className="issue label"><span>/05</span> Selected work &nbsp; / &nbsp; {project.code}</div>
      <Headline text={project.heading} />
      <div className="strip" data-reveal="" onPointerLeave={() => setPreview(null)}>
        {project.features.map(([feature], i) => (
          <button key={feature} style={{ '--i': i }} onClick={() => show(i)}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(i) }}
            onFocus={event => { if (event.target.matches(':focus-visible')) setPreview(i) }}
            onBlur={() => setPreview(null)}
            aria-haspopup="dialog" aria-label={project.title + ' — ' + feature}>
            <FeatureArt project={project} index={i} />
            <span className="caption">{feature}</span>
          </button>
        ))}
      </div>
      <div className="edges label">
        <div className="metadata">
          <button onClick={() => show(0)}>{project.title}</button>
          <p>{project.status || project.subtitle}</p>
          <p>{project.tags.slice(0, 3).join(' / ')}</p>
        </div>
        {project.live
          ? <a className="tape" href={project.live} target="_blank" rel="noreferrer">See live ↗</a>
          : <button className="tape" onClick={() => show(0)}>Explore ↗</button>}
      </div>
    </article>
  )
}

export function ProjectViewer({ project, index }) {
  const [current, setCurrent] = useState(index)
  const count = project.features.length
  const [name, description] = project.features[current]
  function step(n) {
    setCurrent(i => (i + n + count) % count)
  }
  useEffect(() => {
    const key = event => {
      if (event.key === 'ArrowLeft') setCurrent(i => (i + count - 1) % count)
      if (event.key === 'ArrowRight') setCurrent(i => (i + 1) % count)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [count])
  return (
    <div className="grid detail-layout" style={{ '--accent': project.color }}>
      <div className="viewer">
        <a key={current} className="scene" href={mockup(project,current)} target="_blank" rel="noreferrer"
          aria-label={'Open ' + name + ' UI concept in 4K'}>
          <FeatureArt project={project} index={current} />
        </a>
        <div className="controls label">
          <button className="tape" onClick={() => step(-1)}>← Previous</button>
          <span>0{current + 1} / 0{count}</span>
          <button className="tape" onClick={() => step(1)}>Next →</button>
        </div>
      </div>
      <div className="detail-copy">
        <div aria-live="polite" key={name} className="feature-text">
          <a href={mockup(project,current)} target="_blank" rel="noreferrer" className="label concept-link">View 4K UI mockup ↗</a>
          <h2>{name}</h2>
          <p>{description}</p>
        </div>
        <h3 className="label">{project.subtitle} {project.status && ' · ' + project.status}</h3>
        <p>{project.description}</p>
        {project.bullets && <details>
          <summary>Technical details</summary>
          <ul>{project.bullets.map(text => <li key={text}>{text}</li>)}</ul>
        </details>}
        <p>{project.tags.join(' / ')}</p>
        <div className="actions label">
          {project.github && <a href={project.github} className="tape" target="_blank" rel="noreferrer">GitHub ↗</a>}
          {project.live && <a href={project.live} className="tape" target="_blank" rel="noreferrer">See live ↗</a>}
        </div>
      </div>
    </div>
  )
}
