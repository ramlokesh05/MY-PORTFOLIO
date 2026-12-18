import { aboutData, certificationsData, educationData, profileData as profile, skillGroupsData } from '../data/portfolioData'
import { Headline, SectionHeading } from './Type'
import { media } from './media'

const names = ['Languages', 'Tools & Cloud', 'Soft Skills']

function SkillList({ group }) {
  return (
    <div className="skill-info">
      <h2 className="large">{group.title}</h2>
      <p>{group.subtitle}</p>
      {group.skills.map(skill => (
        <div key={skill.name} className="grid skill-row">
          <h3>{skill.name}</h3><p className="label">{skill.tier}</p><p>{skill.desc}</p>
        </div>
      ))}
    </div>
  )
}

export function Skills({ open }) {
  return (
    <section className="skills" id="skills">
      <SectionHeading number="04" title="Skills">Infrastructure, DevOps<br />&amp; orchestration.</SectionHeading>
      <div className="skill-buttons">
        {skillGroupsData.map((group, i) => (
          <button key={group.id} aria-haspopup="dialog"
            onClick={() => open({ title: names[i], type: 'skills', content: <SkillList group={group} /> })}>
            <Headline text={names[i]} as="span" />
            <span className="tools-preview label" aria-hidden="true">{group.skills.slice(0,4).map(s => s.name).join('    /    ')}</span>
          </button>
        ))}
      </div>
      {aboutData.accordions.map(group => (
        <div className="grid domains" key={group.id} data-reveal="">
          <h3 className="label">{group.title.replace('~ ', '')}</h3>
          <div>{group.items.map(item => <a href={item.href} key={item.label}>{item.label}</a>)}</div>
        </div>
      ))}
    </section>
  )
}

function Certificate({ cert }) {
  return (
    <div className="grid detail-layout">
      <a className="viewer" href={media(cert.image)} target="_blank" rel="noreferrer">
        <img src={media(cert.image)} alt={cert.fullTitle} />
      </a>
      <div className="detail-copy">
        <h2>{cert.fullTitle}</h2><p>{cert.desc}</p>
        <p>{cert.issuer} / {cert.date}<br />ID {cert.verifyId}</p>
        <div className="actions label">
          <a className="tape" href={cert.verifyUrl} target="_blank" rel="noreferrer">Verify credential</a>
          <a className="tape" href={media(cert.image)} target="_blank" rel="noreferrer">Open certificate</a>
        </div>
      </div>
    </div>
  )
}

export function Education() {
  return (
    <section className="background" id="education">
      <SectionHeading number="03" title="Education">Computer Science<br />&amp; Engineering.</SectionHeading>
      <figure className="portrait">
        <img loading="lazy" src={media(profile.avatar)} alt={profile.fullName} />
        <figcaption className="edges label">
          <span>{profile.fullName}<br />{profile.role}</span>
          <a href={media(profile.resumeUrl)} target="_blank" rel="noreferrer" className="tape">View résumé</a>
        </figcaption>
      </figure>
      <div className="grid schools">
        {educationData.map(school => (
          <article key={school.id} data-reveal="">
            <div className="school-photo"><img loading="lazy" src={media(school.image)} alt={school.institution} /></div>
            <p className="label">{school.year}</p>
            <h3>{school.institution}</h3>
            <p>{school.degree}</p>
            <details>
              <summary className="label">{school.score}</summary>
              {school.highlights.map(text => <p key={text}>{text}</p>)}
              <p className="label">{school.tags.join(' / ')}</p>
            </details>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Certifications({ open }) {
  return (
    <section id="certifications">
      <SectionHeading number="06" title="Certifications">{certificationsData.length} credentials</SectionHeading>
      <div className="credentials">
        {certificationsData.map(cert => (
          <button className="grid credential" key={cert.id} data-reveal="" aria-haspopup="dialog"
            onClick={() => open({ type: 'certificate', title: cert.title, content: <Certificate cert={cert} /> })}>
            <span className="label">{cert.issuer}
              <img className="credential-preview" src={media(cert.image)} loading="lazy" alt="" />
            </span>
            <span>{cert.title}</span><span className="label">{cert.date}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
