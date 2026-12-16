import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import InkSignature from '../components/InkSignature'
import MetallicText from '../components/MetallicText'
import { profileData } from '../data/portfolioData'

const MotionDiv = motion.div
const MotionForm = motion.form

export default function Contact() {
  const [formOpen, setFormOpen] = useState(false)
  const [status, setStatus] = useState('idle')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    const data = new FormData(e.target)
    try {
      const res = await fetch('https://formspree.io/f/xdkrawjo', {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        setStatus('sent')
        e.target.reset()
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <footer
      id="contact"
      className="relative w-full overflow-hidden border-t border-hairline bg-canvas"
    >
      {/* Fine Laid Linen Gallery Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.48] dark:opacity-[0.08] dark:invert"
        style={{
          backgroundImage: 'url("./images/tex-linen.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-12 pt-20 pb-12">
        {/* Top-Left Section Heading */}
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-6 mb-12 border-b border-hairline">
          <h2 className="font-serif italic text-[clamp(1.6rem,3.6vw,3rem)] leading-[1.24] text-ink font-normal">
            Say <MetallicText text="hello" variant="gold" className="text-[1.22em]" />
          </h2>
          <span className="text-xs uppercase tracking-[0.22em] text-muted">
            Open for Opportunities
          </span>
        </div>

        {/* Editorial CTA + Toggle Form + Right-Side Signature */}
        <MotionDiv
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center mb-16"
        >
          <div className="lg:col-span-7 space-y-6">
            <p className="font-serif italic text-lg md:text-2xl text-body max-w-2xl leading-relaxed">
              Have a cloud architecture challenge, DevOps role, or project in mind?
              Let&apos;s connect.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <a
                href={`mailto:${profileData.email}`}
                className="text-xl md:text-3xl font-medium text-ink hover:text-accent transition-colors underline underline-offset-8 decoration-ink/30 hover:decoration-accent"
              >
                {profileData.email}
              </a>
              <button
                type="button"
                onClick={() => setFormOpen((prev) => !prev)}
                className="px-4 py-2 rounded-full border border-hairline bg-surface text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
              >
                {formOpen ? 'Close form' : 'Send a message'}
              </button>
            </div>

            <AnimatePresence>
              {formOpen && (
                <MotionForm
                  initial={{ opacity: 0, y: -12, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -12, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleSubmit}
                  className="mt-8 max-w-xl bg-surface/95 backdrop-blur-md border border-hairline rounded-2xl p-6 space-y-4 overflow-hidden shadow-xl"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-lg bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-accent"
                    />
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="Your email"
                      className="w-full px-4 py-2.5 rounded-lg bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    placeholder="Tell me about your project or opportunity..."
                    className="w-full px-4 py-2.5 rounded-lg bg-canvas border border-hairline text-sm text-ink focus:outline-none focus:border-accent resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="px-5 py-2.5 rounded-full bg-ink text-surface text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50"
                    >
                      {status === 'sending' ? 'Sending...' : 'Send message'}
                    </button>
                    {status === 'sent' && (
                      <span className="text-sm text-accent font-medium">
                        Message sent!
                      </span>
                    )}
                    {status === 'error' && (
                      <span className="text-sm text-red-500">
                        Failed to send. Please email directly.
                      </span>
                    )}
                  </div>
                </MotionForm>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-5 w-full">
            <InkSignature />
          </div>
        </MotionDiv>

        {/* Socials Row */}
        <div className="flex flex-wrap items-center gap-8 py-8 border-t border-hairline text-sm">
          <a
            href={profileData.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            LinkedIn
          </a>
          <a
            href={profileData.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            GitHub
          </a>
          <a
            href={profileData.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            Resume
          </a>
          <a
            href={`mailto:${profileData.email}`}
            className="editorial-link"
          >
            Mail
          </a>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-4">
            <span>© 2026 {profileData.fullName}</span>
            <span>All rights reserved.</span>
          </div>

          <a
            href="#hero"
            className="editorial-link tracking-[0.22em] font-medium"
          >
            Round two <ArrowUp className="w-3.5 h-3.5" />
          </a>

          <span>From India 🇮🇳 with ❤</span>
        </div>
      </div>
    </footer>
  )
}
