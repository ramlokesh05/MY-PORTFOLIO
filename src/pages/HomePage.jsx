import { useEffect, useState, useCallback, useRef } from 'react'
import { VscHome, VscAccount, VscCode, VscProject, VscWorkspaceTrusted, VscMail, VscLibrary } from 'react-icons/vsc'

import Dock from '../components/Dock'
import TextPressure from '../components/TextPressure'
import About from '../sections/About'
import Education from '../sections/Education'
import Skills from '../sections/Skills'
import Projects from '../sections/Projects'
import Certifications from '../sections/Certifications'
import Contact from '../sections/Contact'
import MagicRings from '../components/MagicRings'
import Lightfall from '../components/Lightfall'
import GridScan from '../components/GridScan'
import StarBorder from '../components/StarBorder'
import Dither from '../components/Dither'
import LightRays from '../components/LightRays'
import MagicHour from '../components/ui/magic-hour'

export default function HomePage() {
  const [heroProgress, setHeroProgress] = useState(0)
  const [activeIdx, setActiveIdx] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const mainRef = useRef(null)

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // ─── UNIFIED SCROLL OBSERVER (RAF Throttled for 120 FPS buttery smooth scrolling) ───
  const rafScrollRef = useRef(0)
  const handleScroll = useCallback(() => {
    if (rafScrollRef.current) return
    rafScrollRef.current = requestAnimationFrame(() => {
      rafScrollRef.current = 0
      const main = mainRef.current
      if (!main) return

      const scrollTop = main.scrollTop
      const viewportHeight = main.clientHeight

      // 1. Calculate Hero Scrub Progress (0 to 1) over first 0.95 viewport height
      const scrubDistance = Math.max(1, viewportHeight * 0.95)
      const p = Math.min(1, Math.max(0, scrollTop / scrubDistance))
      setHeroProgress(p)

      // 2. Identify active section for Dock highlighting and dynamic background shader
      const center = scrollTop + viewportHeight * 0.45

      const contactEl = document.getElementById('contact')
      const certsEl = document.getElementById('certs')
      const projectsEl = document.getElementById('projects')
      const skillsEl = document.getElementById('skills')
      const eduEl = document.getElementById('education')

      if (contactEl && center >= contactEl.offsetTop) {
        setActiveIdx(6)
      } else if (certsEl && center >= certsEl.offsetTop) {
        setActiveIdx(5)
      } else if (projectsEl && center >= projectsEl.offsetTop) {
        setActiveIdx(4)
      } else if (skillsEl && center >= skillsEl.offsetTop) {
        setActiveIdx(3)
      } else if (eduEl && center >= eduEl.offsetTop) {
        setActiveIdx(2)
      } else if (p > 0.45) {
        setActiveIdx(1) // About phase
      } else {
        setActiveIdx(0) // Home phase
      }
    })
  }, [])

  // ─── SMOOTH SCROLL TARGETS ───
  const scrollToHome = useCallback(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const scrollToAbout = useCallback(() => {
    const main = mainRef.current
    if (main) {
      main.scrollTo({ top: main.clientHeight * 0.95, behavior: 'smooth' })
    }
  }, [])

  const scrollToSection = useCallback((id) => {
    const main = mainRef.current
    const el = document.getElementById(id)
    if (main && el) {
      main.scrollTo({ top: el.offsetTop, behavior: 'smooth' })
    }
  }, [])

  return (
    <>
      {/* ─── FIXED INTERACTIVE BACKGROUND SHADERS ─── */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        {activeIdx === 2 ? (
          <MagicRings
            color="#EF4444"
            colorTwo="#f5f5f5"
            ringCount={6}
            speed={1}
            attenuation={10}
            lineThickness={2}
            baseRadius={0.35}
            radiusStep={0.1}
            scaleRate={0.1}
            opacity={1}
            blur={0}
            noiseAmount={0.1}
            rotation={0}
            ringGap={1.5}
            fadeIn={0.7}
            fadeOut={0.5}
            followMouse={false}
            mouseInfluence={0.2}
            hoverScale={1.2}
            parallax={0.05}
            clickBurst={false}
          />
        ) : activeIdx === 3 ? (
          <Lightfall
            colors={['#A6C8FF', '#5227FF', '#FF9FFC']}
            backgroundColor="#000000"
            speed={0.5}
            streakCount={2}
            streakWidth={1}
            streakLength={1}
            glow={1}
            density={0.6}
            twinkle={1}
            zoom={3}
            backgroundGlow={0.5}
            opacity={1}
            mouseInteraction
            mouseStrength={0.5}
            mouseRadius={1}
            color1="#eaeced"
            color2="#000000"
            color3="#de072c"
          />
        ) : activeIdx === 4 ? (
          <Dither
            waveColor={[1, 0.2, 0.2]}
            disableAnimation={false}
            enableMouseInteraction
            mouseRadius={0.3}
            colorNum={4}
            waveAmplitude={0.3}
            waveFrequency={3}
            waveSpeed={0.05}
          />
        ) : activeIdx === 5 ? (
          <LightRays
            raysOrigin="top-center"
            raysColor="#f39191"
            raysSpeed={1}
            lightSpread={0.5}
            rayLength={3}
            followMouse={true}
            mouseInfluence={0.1}
            noiseAmount={0}
            distortion={0}
            className="custom-rays"
            pulsating={false}
            fadeDistance={1}
            saturation={1}
          />
        ) : activeIdx === 6 ? (
          <GridScan
            sensitivity={0.55}
            lineThickness={1}
            linesColor="#2F293A"
            gridScale={0.1}
            scanColor="#F43F5E"
            scanOpacity={0.4}
            enablePost
            bloomIntensity={0.6}
            chromaticAberration={0.002}
            noiseIntensity={0.01}
            lineJitter={0.1}
            scanGlow={0.5}
            scanSoftness={2}
            enableWebcam={false}
            showPreview={false}
          />
        ) : null}

        {/* Dark overlay for text legibility */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.42)',
          }}
        />
      </div>

      {/* ─── SITE SHELL ─── */}
      <div
        className="relative w-full h-screen text-[var(--color-fg)] overflow-hidden flex flex-col"
        style={{ zIndex: 1 }}
      >
        {/* ─── MAIN UNIFIED CONTINUOUS SCROLL CONTAINER ─── */}
        <main
          id="main-scroll-container"
          ref={mainRef}
          onScroll={handleScroll}
          className="flex-1 w-full h-full relative overflow-y-auto overflow-x-hidden"
        >
          {/* ─── SECTION 0 & 1: HERO & ABOUT 120 FPS VIDEO SCROLL ─── */}
          <div
            id="hero-track"
            className="relative w-full"
            style={{ height: isMobile ? '180vh' : '220vh' }}
          >
            <div className="sticky top-0 w-full h-screen overflow-hidden">
              <MagicHour
                progress={heroProgress}
                aspectRatio="auto"
                fps={60}
                className="w-full h-full"
                desktopSrc="/magic-bg.mp4"
                mobileSrc="/magic-bg.mp4"
                poster="/magic-poster.jpg"
                readouts={false}
                hint="SCROLL TO EXPLORE"
                phase1Content={
                  <div className="w-full max-w-xl flex flex-col items-start text-left drop-shadow-2xl">
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '600px',
                        height: isMobile ? '64px' : '90px',
                        pointerEvents: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                      }}
                    >
                      <TextPressure
                        text="RAM LOKESH"
                        flex={false}
                        alpha={false}
                        stroke={false}
                        width
                        weight
                        italic
                        textColor="#ffffff"
                        strokeColor="#ff102a"
                        minFontSize={isMobile ? 26 : 42}
                        textAlign="left"
                      />
                    </div>
                    {/* Red Line Divider */}
                    <div
                      style={{
                        width: '44px',
                        height: '2px',
                        background: 'var(--color-red)',
                        marginTop: isMobile ? '0.3rem' : '0.5rem',
                        marginLeft: 0,
                      }}
                    />
                    {/* Sub-text - Left Aligned */}
                    <p
                      className="font-mono text-left pointer-events-auto text-[var(--color-fg)]"
                      style={{
                        fontSize: isMobile ? '9px' : '11px',
                        letterSpacing: '0.18em',
                        lineHeight: 1.9,
                        maxWidth: isMobile ? '290px' : '380px',
                        marginTop: isMobile ? '0.8rem' : '1.3rem',
                        opacity: 0.9,
                      }}
                    >
                      <span className="whitespace-nowrap block">CLOUD ENGINEERING &amp; DEVOPS</span>
                      <span className="whitespace-nowrap block">KEEPING SERVERS ALIVE VIA SHEER WILLPOWER</span>
                    </p>
                    {/* Social links - Left Aligned */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        gap: '1.25rem',
                        marginTop: isMobile ? '1rem' : '1.4rem',
                        pointerEvents: 'auto',
                      }}
                    >
                      <a
                        href="https://linkedin.com/in/karri-lokesh"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/60 hover:text-[var(--color-red)] transition-all duration-300 hover:scale-110 hover:drop-shadow-[0_0_8px_rgba(255,16,42,0.6)]"
                        aria-label="LinkedIn"
                      >
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                      </a>
                      <a
                        href="https://github.com/ramlokesh05"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/60 hover:text-[var(--color-red)] transition-all duration-300 hover:scale-110 hover:drop-shadow-[0_0_8px_rgba(255,16,42,0.6)]"
                        aria-label="GitHub"
                      >
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                      </a>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          window.open('/resume.pdf', '_blank')
                        }}
                        className="text-white/60 hover:text-[var(--color-red)] transition-all duration-300 hover:scale-110 hover:drop-shadow-[0_0_8px_rgba(255,16,42,0.6)] cursor-pointer"
                        aria-label="Resume"
                      >
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                        </svg>
                      </button>
                    </div>
                    {/* Button - Left Aligned */}
                    <div style={{ marginTop: isMobile ? '1.2rem' : '1.8rem' }} className="pointer-events-auto">
                      <StarBorder
                        as="button"
                        color="#ff102a"
                        speed="3s"
                        onClick={scrollToAbout}
                        className="font-mono uppercase cursor-pointer"
                        style={{ borderRadius: '20px' }}
                        innerStyle={{
                          padding: '12px 36px',
                          fontSize: '10px',
                          letterSpacing: '0.3em',
                          background: 'black',
                          color: 'white',
                          border: '1px solid rgba(255,16,42,0.3)',
                        }}
                      >
                        EXPLORE PROFILE ➔
                      </StarBorder>
                    </div>
                  </div>
                }
                phase2Content={
                  <div className="w-full flex items-start justify-start p-2">
                    <About />
                  </div>
                }
              />
            </div>
          </div>

          {/* ─── SECTION 2: EDUCATION ─── */}
          <section
            id="education"
            className="w-full min-h-screen py-16 md:py-24 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-center relative z-10"
          >
            <Education />
          </section>

          {/* ─── SECTION 3: SKILLS ─── */}
          <section
            id="skills"
            className="w-full min-h-screen py-16 md:py-24 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-center relative z-10"
          >
            <Skills />
          </section>

          {/* ─── SECTION 4: PROJECTS ─── */}
          <section
            id="projects"
            className="w-full min-h-screen py-16 md:py-24 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-center relative z-10"
          >
            <Projects />
          </section>

          {/* ─── SECTION 5: CERTIFICATIONS ─── */}
          <section
            id="certs"
            className="w-full min-h-screen py-16 md:py-24 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-center relative z-10"
          >
            <Certifications />
          </section>

          {/* ─── SECTION 6: CONTACT ─── */}
          <section
            id="contact"
            className="w-full min-h-screen pt-16 pb-44 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-center relative z-10"
          >
            <Contact />
          </section>
        </main>

        {/* ─── MAC-STYLE BOTTOM DOCK (Highlights dynamically as you scroll) ─── */}
        <Dock
          items={[
            {
              icon: <VscHome size={18} />,
              label: 'Home',
              onClick: scrollToHome,
              className: activeIdx === 0 ? 'active' : '',
            },
            {
              icon: <VscAccount size={18} />,
              label: 'About',
              onClick: scrollToAbout,
              className: activeIdx === 1 ? 'active' : '',
            },
            {
              icon: <VscLibrary size={18} />,
              label: 'Education',
              onClick: () => scrollToSection('education'),
              className: activeIdx === 2 ? 'active' : '',
            },
            {
              icon: <VscCode size={18} />,
              label: 'Skills',
              onClick: () => scrollToSection('skills'),
              className: activeIdx === 3 ? 'active' : '',
            },
            {
              icon: <VscProject size={18} />,
              label: 'Projects',
              onClick: () => scrollToSection('projects'),
              className: activeIdx === 4 ? 'active' : '',
            },
            {
              icon: <VscWorkspaceTrusted size={18} />,
              label: 'Certs',
              onClick: () => scrollToSection('certs'),
              className: activeIdx === 5 ? 'active' : '',
            },
            {
              icon: <VscMail size={18} />,
              label: 'Contact',
              onClick: () => scrollToSection('contact'),
              className: activeIdx === 6 ? 'active' : '',
            },
          ]}
          panelHeight={isMobile ? 52 : 68}
          baseItemSize={isMobile ? 36 : 50}
          magnification={isMobile ? 52 : 70}
          visible={heroProgress > 0.35 || activeIdx > 0}
        />
      </div>
    </>
  )
}
