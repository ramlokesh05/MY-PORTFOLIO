import { motion } from 'framer-motion'
import MetallicText from '../components/MetallicText'
import { skillGroupsData } from '../data/portfolioData'

const MotionDiv = motion.div

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative w-full border-t border-hairline bg-canvas overflow-hidden"
    >
      {/* Precision Architectural Drafting Dot-Matrix Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.38] dark:opacity-[0.22]"
        style={{
          backgroundImage:
            'radial-gradient(circle, currentColor 0.75px, transparent 0.75px)',
          backgroundSize: '22px 22px',
          color: 'var(--color-hairline)',
        }}
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-12 py-20 md:py-28">
        {/* Top-Left Golden Section Heading */}
        <MotionDiv
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 mb-14 md:mb-18"
        >
          <h2
            id="skills-heading"
            className="font-serif italic text-[clamp(1.25rem,2.9vw,2.7rem)] leading-[1.2] tracking-[-0.015em] font-normal whitespace-nowrap"
          >
            <MetallicText text="Skills & Craft" variant="gold" className="text-[1.18em]" />
          </h2>
          <span className="text-xs uppercase tracking-[0.22em] text-muted">
            Core Technical Stack
          </span>
        </MotionDiv>

        {/* Minimal 3-Column Editorial Stack */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 border-t border-hairline pt-10">
          {skillGroupsData.map((group, idx) => (
            <MotionDiv
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className="font-serif italic text-2xl md:text-[1.7rem] text-ink font-normal leading-tight">
                  {group.title}
                </h3>
                <p className="text-xs text-muted">{group.subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill.name}
                    title={skill.desc}
                    className="px-3.5 py-1.5 rounded-full bg-surface border border-hairline text-xs sm:text-sm text-ink hover:border-accent hover:text-accent transition-colors cursor-default"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </MotionDiv>
          ))}
        </div>
      </div>
    </section>
  )
}
