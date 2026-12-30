import { useState } from 'react'
import { profileData as profile } from '../data/portfolioData'
import { Headline } from './Type'
import { media } from './media'
import Orbit from './Orbit'

export function Contact({ open }) {
  return (
    <footer id="contact">
      <div className="grid contact-heading label">
        <span>/07</span><h2>Contact</h2><a href="#intro" className="tape">{profile.name}</a>
      </div>
      <div className="grid invitation">
        <p data-reveal="">Got a project in mind?<br />Let's build it <em>together.</em></p>
        <button className="hello" aria-haspopup="dialog"
          onClick={() => open({ type: 'contact', title: 'Say hello' })}>
          <Orbit />
          <span>Say hello <b aria-hidden="true">↗</b></span>
        </button>
      </div>
      <div className="grid email large" data-reveal="">
        <span>E:</span><a href={profile.socials.email}>{profile.email}</a>
      </div>
      <div className="grid directory label">
        <nav aria-label="Main sections">
          {['Intro', 'About', 'Showreel', 'Education', 'Skills', 'Projects', 'Certifications'].map(item =>
            <a className="tape" key={item} href={'#' + item.toLowerCase()}>{item}</a>
          )}
        </nav>
        <div>
          <a className="tape" href={profile.socials.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="tape" href={profile.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="tape" href={media(profile.resumeUrl)} target="_blank" rel="noreferrer">View résumé</a>
          <a className="tape" href={media(profile.resumeUrl)} download={profile.resumeDownloadName}>Download résumé</a>
        </div>
      </div>
      <a className="signature-link" href="#intro" aria-label="Ram Lokesh — Back to top">
        <Headline text={profile.name} as="div" fill />
      </a>
      <div className="credits label">
        <p>© 2026 {profile.fullName}<br />All rights reserved</p>
        <p>From India</p>
        <a className="tape" href="#intro">Back to top</a>
      </div>
    </footer>
  )
}

export function Message({ topic }) {
  const [status, setStatus] = useState('idle')
  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setStatus('sending')
    try {
      const response = await fetch(profile.formspreeEndpoint, {
        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Submission failed')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }
  return (
    <form className="message" onSubmit={send}>
      <input type="hidden" name="subject" value={topic} />
      <h2 className="large">{topic}</h2>
      <p>Have a cloud architecture challenge, DevOps role, or project in mind? Let's connect.</p>
      <label>Your name<input name="name" autoComplete="name" required /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Message<textarea name="message" rows="4" required /></label>
      <button className="tape label" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p role="status">
        {status === 'sent' && 'Thank you. Your message has been sent.'}
        {status === 'error' && <>Message could not be sent. Please try again or <a href={profile.socials.email}>email me</a>.</>}
      </p>
    </form>
  )
}
