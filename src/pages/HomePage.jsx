import { useEffect, useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { FoilFilters } from '../components/MetallicText'
import ScrollExpand from '../components/ScrollExpand'
import { profileData } from '../data/portfolioData'
import About, { AboutOverlayContent } from '../sections/About'
import Certifications from '../sections/Certifications'
import Contact from '../sections/Contact'
import Education from '../sections/Education'
import Hero from '../sections/Hero'
import Projects from '../sections/Projects'
import Skills from '../sections/Skills'

export default function HomePage() {
  const [dark, setDark] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  )
  const portraitAnchorRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <FoilFilters />

      {/* Minimal Floating Theme Toggle */}
      <button
        type="button"
        onClick={() => setDark((prev) => !prev)}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        className="fixed top-5 right-5 z-50 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/80 backdrop-blur-md border border-hairline text-ink hover:border-accent hover:text-accent transition-colors shadow-sm"
      >
        {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <main className="relative z-10">
        {isDesktop ? (
          <ScrollExpand
            src={profileData.avatar}
            alt={profileData.fullName}
            title="About Me"
            anchorRef={portraitAnchorRef}
            anchorTargetId="about"
            underlay={<Hero portraitAnchorRef={portraitAnchorRef} contained />}
            startRadius={12}
            endRadius={0}
            mediaZoom={1.06}
            scrollDistance={1.0}
            holdDistance={0.35}
            smoothing={0.12}
            overlayScrim={0.78}
            useWindowScroll
          >
            <AboutOverlayContent />
          </ScrollExpand>
        ) : (
          <>
            <Hero />
            <About />
          </>
        )}

        <Education />
        <Skills />
        <Certifications />
        <Projects />
        <Contact />
      </main>
    </div>
  )
}
