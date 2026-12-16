import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import CardSwap, { Card } from '../components/CardSwap'
import MetallicText from '../components/MetallicText'
import { projectsData } from '../data/portfolioData'

const MotionDiv = motion.div

export default function Projects() {
  const swapRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  )
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 639px)').matches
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

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const activeProject = projectsData[activeIndex] ?? projectsData[0]

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative w-full overflow-hidden border-t border-hairline bg-canvas"
    >
      {/* Subtle Diagonal Woven Vellum Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.42] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, var(--color-hairline) 0, var(--color-hairline) 1px, transparent 1px, transparent 14px)',
        }}
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-12 py-20 md:py-28">
      {/* Massive Editorial Serif Header */}
      <MotionDiv
        initial={{ opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 mb-12 md:mb-16"
      >
        <h2
          id="projects-heading"
          className="font-serif italic text-[clamp(1.14rem,3.12vw,2.96rem)] leading-[1.24] tracking-[-0.015em] font-normal whitespace-nowrap"
        >
          <MetallicText text="Selected Works" variant="gold" className="text-[1.18em]" />
        </h2>
        <span className="text-xs uppercase tracking-[0.22em] text-muted">
          Featured Engineering
        </span>
      </MotionDiv>

      {/* Split Editorial Showcase + 3D Interactive CardSwap Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Synchronized Active Project Case Study Details */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <MotionDiv
              key={activeProject.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-surface border border-hairline text-xs font-medium text-ink">
                  {activeProject.complexity} Complexity
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
                  {activeProject.subtitle}
                </p>
                <h3 className="font-serif italic text-3xl md:text-4xl font-normal tracking-tight text-ink">
                  {activeProject.title}
                </h3>
              </div>

              <p className="font-serif italic text-lg leading-relaxed text-muted">
                {activeProject.description}
              </p>

              {activeProject.bullets?.length > 0 && (
                <ul className="space-y-1.5 text-sm text-muted">
                  {activeProject.bullets.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="text-accent mt-0.5 text-xs">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {activeProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2.5 py-1 rounded-md bg-surface text-muted border border-hairline"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                {activeProject.live && (
                  <a
                    href={activeProject.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-sm font-medium"
                  >
                    See it in action <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {activeProject.github && (
                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-sm font-medium text-muted"
                  >
                    Source on GitHub <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </MotionDiv>
          </AnimatePresence>

          {/* Deck Controls & Project Index Tabs */}
          <div className="pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => swapRef.current?.prev()}
                aria-label="Previous project"
                className="w-9 h-9 rounded-full border border-hairline bg-surface text-ink inline-flex items-center justify-center hover:border-accent hover:text-accent transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => swapRef.current?.next()}
                aria-label="Next project"
                className="w-9 h-9 rounded-full border border-hairline bg-surface text-ink inline-flex items-center justify-center hover:border-accent hover:text-accent transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {projectsData.map((project, idx) => {
                const isCurrent = idx === activeIndex
                const shortName = project.title.split(' ')[0]
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => swapRef.current?.goTo(idx)}
                    aria-label={`Show ${project.title}`}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      isCurrent
                        ? 'bg-ink text-surface border-ink'
                        : 'bg-surface border-hairline text-muted hover:border-accent hover:text-accent'
                    }`}
                  >
                    {shortName}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right: React Bits Interactive 3D CardSwap Stage */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full h-[360px] sm:h-[460px] lg:h-[520px] relative">
            <CardSwap
              ref={swapRef}
              width={isMobile ? 320 : 480}
              height={isMobile ? 240 : 350}
              cardDistance={isMobile ? 28 : 54}
              verticalDistance={isMobile ? 34 : 62}
              depth={isMobile ? 55 : 85}
              skewAmount={5}
              visibleCards={4}
              delay={4800}
              autoplay
              pauseOnHover
              draggable
              speed={1}
              bounce={0.35}
              parallax={0.5}
              hoverSpread={0.14}
              dim={0.45}
              cardRadius={18}
              intro
              theme={isDark ? 'dark' : 'light'}
              onChange={(idx) => setActiveIndex(idx)}
            >
              {projectsData.map((project) => (
                <Card key={project.id}>
                  <div className="card-swap-item">
                    <div className="card-swap-head justify-between">
                      <span className="card-swap-title font-serif italic text-base">
                        {project.title}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] opacity-70 shrink-0">
                        {project.complexity}
                      </span>
                    </div>
                    <div className="card-swap-media">
                      <img
                        src={project.image}
                        alt={project.title}
                        draggable={false}
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </CardSwap>
          </div>
          <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-muted/80 text-center">
            Drag front card to swap · Click cards behind to bring forward
          </p>
        </div>
      </div>
      </div>
    </section>
  )
}
