import { useRef, useState, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'

export default function About() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-50px' })
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div
      ref={sectionRef}
      className="w-full max-w-2xl lg:max-w-5xl xl:max-w-6xl flex flex-col justify-center pointer-events-auto py-2"
    >
      {/* ─── SECTION HEADER ─── */}
      <div className="flex flex-col items-start w-full mb-3 md:mb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-[var(--color-red)] animate-pulse shadow-[0_0_8px_#ff102a]" />
          <span className="font-mono text-[9px] sm:text-[10px] text-[var(--color-red)] tracking-[0.3em] uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            // 01. DOSSIER &amp; IDENTITY
          </span>
        </div>
        <h2 className="font-wide font-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white tracking-tight uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
          WHO AM I ANYWAY?
        </h2>
        <div className="w-12 md:w-16 h-[2px] bg-[var(--color-red)] mt-1.5 shadow-[0_0_10px_#ff102a]" />
      </div>

      {/* ─── MAIN DOSSIER LAYOUT (Box-Free, Left-Docked, Maximum 4K Background Visibility) ─── */}
      <div className="flex flex-col md:flex-row gap-8 md:gap-14 lg:gap-18 items-center md:items-start w-full">
        
        {/* ─── LEFT: COMMANDING PHOTO CARD (Slightly Reduced Size) ─── */}
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
          className="flex-shrink-0 flex flex-col items-center md:items-start"
        >
          <div className="relative group">
            {/* Slightly Reduced Photo Frame */}
            <div className="w-48 h-64 sm:w-56 sm:h-74 md:w-60 md:h-80 lg:w-66 lg:h-[355px] rounded-2xl overflow-hidden border-2 border-white/30 shadow-[0_16px_50px_rgba(0,0,0,0.95)] transition-all duration-500 group-hover:border-[var(--color-red)] group-hover:shadow-[0_0_36px_rgba(255,16,42,0.6)]">
              <img
                src="/profile.jpg"
                alt="Ram Lokesh"
                className="w-full h-full object-cover object-center filter grayscale contrast-115 group-hover:grayscale-0 transition-all duration-700 scale-100 group-hover:scale-105"
              />
            </div>
            {/* Live Status Badge */}
            <div className="absolute -bottom-3 -right-2 bg-black/95 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full flex items-center gap-2 shadow-2xl">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-[8px] sm:text-[9px] uppercase tracking-widest text-white/90 font-bold">
                AVAILABLE
              </span>
            </div>
          </div>
          {/* Portrait Label */}
          <div className="mt-4 text-center md:text-left">
            <span className="font-mono text-[11px] sm:text-[12px] text-[var(--color-red)] font-bold tracking-[0.2em] block uppercase">
              RAM LOKESH
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] text-white/60 tracking-wider block mt-0.5 uppercase">
              DEV / CLOUD ARCHITECT
            </span>
          </div>
        </motion.div>

        {/* ─── RIGHT: OPEN CINEMATIC TYPOGRAPHY & LIVE PROJECT METRICS (Shifted Toward Center) ─── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.2, ease: 'easeOut' }}
          className="flex-1 flex flex-col gap-5 w-full text-left pt-1 md:pl-6 lg:pl-10"
        >
          {/* Bio Paragraph (Open Cinematic Typography, Maximum Background Visibility, Centered Balance) */}
          <p
            className="font-body text-base sm:text-lg md:text-xl text-white font-medium leading-relaxed max-w-xl"
            style={{
              textShadow: '0 2px 8px #000000, 0 0 20px #000000, 0 4px 24px rgba(0,0,0,0.95)'
            }}
          >
            Computer Science Engineering student specializing in{' '}
            <span
              className="text-[var(--color-red)] font-bold tracking-wide"
              style={{ textShadow: '0 0 16px rgba(255,16,42,0.8), 0 2px 6px #000000' }}
            >
              Cloud Architecture
            </span>
            ,{' '}
            <span
              className="text-[var(--color-red)] font-bold tracking-wide"
              style={{ textShadow: '0 0 16px rgba(255,16,42,0.8), 0 2px 6px #000000' }}
            >
              DevOps orchestration
            </span>
            , and backend API systems. Dedicated to automating scalable CI/CD pipelines, containerized microservices, and resilient cloud infrastructure.
          </p>

          {/* Core Focus Domains - Open Inline Badges (Zero Boxes) */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
            <span
              className="font-mono text-[9px] sm:text-[10px] text-white/95 tracking-widest uppercase flex items-center gap-2 font-semibold"
              style={{ textShadow: '0 2px 6px #000000, 0 0 12px #000000' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-red)] shadow-[0_0_8px_#ff102a]" />
              CLOUD INFRASTRUCTURE
            </span>
            <span className="text-white/30">•</span>
            <span
              className="font-mono text-[9px] sm:text-[10px] text-white/95 tracking-widest uppercase flex items-center gap-2 font-semibold"
              style={{ textShadow: '0 2px 6px #000000, 0 0 12px #000000' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-red)] shadow-[0_0_8px_#ff102a]" />
              CI/CD &amp; AUTOMATION
            </span>
            <span className="text-white/30">•</span>
            <span
              className="font-mono text-[9px] sm:text-[10px] text-white/95 tracking-widest uppercase flex items-center gap-2 font-semibold"
              style={{ textShadow: '0 2px 6px #000000, 0 0 12px #000000' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-red)] shadow-[0_0_8px_#ff102a]" />
              KUBERNETES &amp; APIS
            </span>
          </div>

          {/* Metric Readouts (YOE replaced with Live Projects, Pure Typography, Zero Boxes) */}
          <div className="flex items-center gap-7 sm:gap-11 pt-4">
            <div className="flex flex-col items-start">
              <span
                className="font-mono text-3xl sm:text-4xl md:text-5xl font-black text-white"
                style={{ textShadow: '0 4px 16px #000000, 0 0 28px #000000' }}
              >
                2027
              </span>
              <span
                className="font-mono text-[8px] sm:text-[9px] tracking-[0.25em] text-[var(--color-red)] uppercase font-bold mt-1.5"
                style={{ textShadow: '0 2px 6px #000000, 0 0 10px rgba(255,16,42,0.6)' }}
              >
                GRADUATION
              </span>
            </div>

            <div className="w-[1px] h-12 bg-white/30 shadow-[0_0_8px_rgba(0,0,0,0.9)]" />

            <div className="flex flex-col items-start">
              <span
                className="font-mono text-3xl sm:text-4xl md:text-5xl font-black text-white"
                style={{ textShadow: '0 4px 16px #000000, 0 0 28px #000000' }}
              >
                4+
              </span>
              <span
                className="font-mono text-[8px] sm:text-[9px] tracking-[0.25em] text-[var(--color-red)] uppercase font-bold mt-1.5"
                style={{ textShadow: '0 2px 6px #000000, 0 0 10px rgba(255,16,42,0.6)' }}
              >
                LIVE PROJECTS
              </span>
            </div>

            <div className="w-[1px] h-12 bg-white/30 shadow-[0_0_8px_rgba(0,0,0,0.9)]" />

            <div className="flex flex-col items-start">
              <span
                className="font-mono text-3xl sm:text-4xl md:text-5xl font-black text-white"
                style={{ textShadow: '0 4px 16px #000000, 0 0 28px #000000' }}
              >
                5
              </span>
              <span
                className="font-mono text-[8px] sm:text-[9px] tracking-[0.25em] text-[var(--color-red)] uppercase font-bold mt-1.5"
                style={{ textShadow: '0 2px 6px #000000, 0 0 10px rgba(255,16,42,0.6)' }}
              >
                CERTIFICATIONS
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
