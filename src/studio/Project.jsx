import { useEffect, useState } from 'react'
import { Headline } from './Type'
import { media } from './media'

const settings = {
  devops: { heading: 'DevOps', cover: 'earth.jpg', color: '#0649ea', feature: 'CI/CD' },
  'expense-tracker': { heading: 'Expenses', cover: 'sunset.avif', color: '#bb412b', feature: 'Analytics' },
  'university-management': { heading: 'University', cover: 'field.jpg', color: '#4434c2', feature: 'Records' },
  'car-rental': { heading: 'Car Rental', cover: 'desert.jpg', color: '#15544d', feature: 'Fleet' },
}
const views = ['Cover', 'Artwork', 'Overview', 'Stack', 'Features', 'Details']

function Slide({ project, index }) {
  const { title, subtitle, bullets, tags, description, code } = project
  const image = media(project.image)
  const { heading, cover, color, feature } = settings[project.id]
  return (
    <div className={'slide view-' + index} style={{ '--color': color }}>
      {index === 0 && <><small>{code}</small><strong>{heading}</strong><img src={image} alt="" /></>}
      {index === 1 && <img src={image} alt={title} />}
      {index === 2 && <><small>{title}</small><strong>{subtitle}</strong><p>{description}</p></>}
      {index === 3 && <>{tags.map(tag => <span key={tag}>{tag}</span>)}</>}
      {index === 4 && <><strong>{feature}</strong>{bullets.map(item => <p key={item}>{item}</p>)}</>}
      {index === 5 && <><img src={media('./studio/' + cover)} alt="" /><strong>{title}</strong><small>{code}</small></>}
    </div>
  )
}

export function Project({ project, open }) {
  const { heading, cover } = settings[project.id]
  const show = (index) => open({ type: 'project', title: project.title, project, index })
  return (
    <article className="project" id={project.id} aria-label={project.title}>
      <img src={media('./studio/' + cover)} loading="lazy" alt="" className="backdrop" />
      <Headline text={heading} />
      <div className="strip" data-reveal="">
        {views.map((name, i) => (
          <button key={name} style={{ '--i': i }} onClick={() => show(i)}
            aria-label={project.title + ' — ' + name}>
            <Slide project={project} index={i} />
          </button>
        ))}
      </div>
      <div className="edges label">
        <div className="metadata">
          <button onClick={() => show(0)}><span>Project</span> {project.title}</button>
          <p><span>Complexity</span> {project.complexity}</p>
          <p><span>Stack</span> {project.tags.slice(0, 3).join(' / ')}</p>
        </div>
        {project.live
          ? <a className="tape" href={project.live} target="_blank" rel="noreferrer">See live</a>
          : <button className="tape" onClick={() => show(0)}>View project</button>}
      </div>
    </article>
  )
}

export function ProjectViewer({ project, index }) {
  const [current, setCurrent] = useState(index)
  const step = (n) => setCurrent(i => (i + n + views.length) % views.length)
  useEffect(() => {
    const key = event => {
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <div className="grid detail-layout">
      <div className="viewer">
        <Slide key={current} project={project} index={current} />
        <div className="controls label">
          <button className="tape" onClick={() => step(-1)}>Previous</button>
          <span aria-live="polite">{current + 1} / {views.length}</span>
          <button className="tape" onClick={() => step(1)}>Next</button>
        </div>
      </div>
      <div className="detail-copy">
        <h2>{project.subtitle}</h2>
        <p>{project.description}</p>
        <ul>{project.bullets.map(text => <li key={text}>{text}</li>)}</ul>
        <p>{project.tags.join(' / ')}</p>
        <div className="actions label">
          <a href={project.github} className="tape" target="_blank" rel="noreferrer">GitHub</a>
          {project.live && <a href={project.live} className="tape" target="_blank" rel="noreferrer">See live</a>}
        </div>
      </div>
    </div>
  )
}
