import { motion } from 'framer-motion'
import MetallicText from '../components/MetallicText'
import ScrollStack, { ScrollStackItem } from '../components/ScrollStack'
import { educationData } from '../data/portfolioData'

const MotionDiv = motion.div

const STAGE_LABELS = {
  matriculation: 'School',
  intermediate: 'Intermediate',
  btech: 'University',
}

// Chronological progression: 1. School -> 2. Intermediate -> 3. University
const ORDERED_EDUCATION = ['matriculation', 'intermediate', 'btech']
  .map((id) => educationData.find((item) => item.id === id))
  .filter(Boolean)

export default function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative w-full border-t border-hairline bg-canvas"
    >
      {/* Honed Travertine Texture (separate overflow-hidden wrapper preserves ScrollStack sticky) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.45] dark:opacity-[0.08] dark:invert"
          style={{
            backgroundImage: 'url("./images/tex-travertine.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-12 py-20 md:py-28">
      <MotionDiv
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mb-12 md:mb-16 space-y-3"
      >
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <h2
            id="education-heading"
            className="font-serif italic text-[clamp(1.14rem,3.12vw,2.96rem)] leading-[1.24] tracking-[-0.015em] font-normal whitespace-nowrap"
          >
            <MetallicText text="Education" variant="gold" className="text-[1.18em]" />
          </h2>
          <span className="text-xs uppercase tracking-[0.22em] text-muted">
            Academic Timeline
          </span>
        </div>
        <p className="font-serif italic text-[1.25rem] md:text-[1.55rem] leading-[1.25] text-ink font-normal max-w-4xl">
          The journey so far — learning, building, and engineering at scale.
        </p>
      </MotionDiv>

      {/* Liquid Glass ScrollStack: 1. School -> 2. Intermediate -> 3. University */}
      <ScrollStack
        useWindowScroll
        smoothScroll={false}
        itemDistance={110}
        itemStackDistance={30}
        stackPosition="14%"
        itemScale={0.04}
        baseScale={0.88}
        dimAmount={0.12}
        tiltAmount={2.5}
        rotationAmount={0.6}
        holdDistance={180}
      >
        {ORDERED_EDUCATION.map((edu) => (
          <ScrollStackItem
            key={edu.id}
            itemClassName="flex flex-col justify-between gap-8 !bg-[#09090b]/85 !border-white/20 !text-[#f5ebdd]"
          >
            {/* Campus Photo with Lighter Radial Black Vignette (Light & Dark Mode) */}
            {edu.image && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[#09090b]"
              >
                <img
                  src={edu.image}
                  alt=""
                  className="w-full h-full object-cover object-center opacity-[0.72] contrast-[1.06]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 76% 82% at 68% 44%, rgba(0,0,0,0.06) 22%, rgba(0,0,0,0.52) 68%, rgba(0,0,0,0.82) 100%), linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.36) 48%, rgba(0,0,0,0.12) 100%)',
                  }}
                />
              </div>
            )}

            {/* Top Glass Header Row */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-5">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold uppercase tracking-[0.18em] text-[#f5ebdd]">
                  {STAGE_LABELS[edu.id]}
                </span>
                <span className="text-xs md:text-sm uppercase tracking-[0.16em] text-[#d6c4b3] font-medium">
                  {edu.year}
                </span>
              </div>
              <span className="text-xs md:text-sm font-semibold px-3.5 py-1 rounded-full bg-black/50 text-[#7dd3fc] border border-white/20 backdrop-blur-md">
                {edu.score}
              </span>
            </div>

            {/* Main Content */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs text-[#38bdf8]" aria-hidden="true">
                    ■
                  </span>
                  <h3 className="font-sans not-italic text-2xl md:text-4xl font-semibold tracking-tight text-[#f5ebdd] leading-tight drop-shadow-sm">
                    {edu.institution}
                  </h3>
                </div>
                <p className="text-base md:text-lg text-[#e7d9ca] font-medium pl-5">
                  {edu.degree}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4">
                {edu.highlights?.length > 0 && (
                  <ul className="space-y-1.5 text-sm md:text-base text-[#d6c4b3]">
                    {edu.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#38bdf8] mt-1 text-xs">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {edu.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {edu.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 rounded-full bg-black/40 border border-white/20 text-[#e7d9ca] backdrop-blur-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollStackItem>
        ))}
      </ScrollStack>
      </div>
    </section>
  )
}
