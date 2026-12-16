import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, FileText, Mail } from 'lucide-react'
import MetallicText from '../components/MetallicText'
import SpotlightCard from '../components/SpotlightCard'
import { profileData } from '../data/portfolioData'

const MotionDiv = motion.div
const MotionH1 = motion.h1

export default function Hero({ portraitAnchorRef = null, contained = false }) {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  )

  useEffect(() => {
    const el = document.documentElement
    const observer = new MutationObserver(() => {
      setIsDark(el.classList.contains('dark'))
    })
    observer.observe(el, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="hero"
      className={`relative w-full overflow-hidden flex flex-col justify-center ${contained ? 'h-full py-4' : 'pt-10 pb-10 md:pt-12 md:pb-12'
        }`}
    >
      {/* Cotton Rag Paper Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.42] dark:opacity-[0.07] dark:invert"
        style={{
          backgroundImage: 'url("./images/tex-cotton.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
        {/* Left: Editorial Intro & Official Icon Links */}
        <div className="lg:col-span-8 space-y-6">
          <MotionH1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif italic text-[clamp(1.72rem,3.15vw,3.05rem)] leading-[1.24] tracking-[-0.015em] text-ink font-normal"
          >
            Hi, I am{' '}
            <MetallicText text="Ram Lokesh" variant="gold" className="text-[1.24em]" />{' '}

          </MotionH1>

          {/* Direct Hero Icon-Only Links */}
          <MotionDiv
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-7 pt-1"
          >
            <a
              href={profileData.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="text-ink hover:text-accent transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
            <a
              href={profileData.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="text-ink hover:text-accent transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href={profileData.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Resume (PDF)"
              title="Resume (PDF)"
              className="text-ink hover:text-accent transition-colors"
            >
              <FileText className="w-5 h-5" />
            </a>
            <a
              href={`mailto:${profileData.email}`}
              aria-label={profileData.email}
              title={profileData.email}
              className="text-ink hover:text-accent transition-colors"
            >
              <Mail className="w-5 h-5" />
            </a>
          </MotionDiv>
        </div>

        {/* Right: React Bits SpotlightCard Profile */}
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4"
        >
          <SpotlightCard
            theme={isDark ? 'dark' : 'light'}
            spotlightColor={isDark ? '#ffe28a' : '#8b5e3c'}
            intensity={isDark ? 0.16 : 0.24}
            spotlightSize={260}
            softness={0.7}
            shape="circle"
            borderGlow={0.75}
            proximity={90}
            smoothing={0.28}
            grain={0.14}
            ambient
            flare
            className="!p-4 xl:!p-5 space-y-4"
            style={{
              '--spotlight-card-surface': 'var(--color-surface)',
              '--spotlight-card-border': 'var(--color-hairline)',
            }}
          >
            {/* Portrait Anchor Frame (expands into full About Me on scroll) */}
            <div
              ref={portraitAnchorRef}
              className="relative aspect-[4/4.2] max-h-[46vh] w-full rounded-xl overflow-hidden bg-canvas border border-hairline"
            >
              <img
                src={profileData.avatar}
                alt={profileData.fullName}
                className="w-full h-full object-cover object-[48%_8%]"
              />
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-canvas/85 backdrop-blur-md border border-hairline text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
                Available · &apos;27
              </span>
            </div>

            {/* Profile Info */}
            <div className="space-y-1">
              <h2 className="font-sans not-italic text-lg font-semibold tracking-tight text-ink">
                {profileData.fullName}
              </h2>
              <p className="text-sm text-muted">
                {profileData.role}
              </p>
            </div>

            {/* Footer Action + Key Stats */}
            <div className="pt-3 border-t border-hairline flex items-center justify-between text-xs">
              <span className="text-muted">4+ Projects · 6 Certs</span>
              <a
                href="#contact"
                className="editorial-link font-medium text-ink"
              >
                Get in touch <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </SpotlightCard>
        </MotionDiv>
      </div>
    </section>
  )
}
