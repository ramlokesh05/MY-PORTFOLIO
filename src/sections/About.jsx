import MetallicText from '../components/MetallicText'
import ScrollExpand from '../components/ScrollExpand'
import { aboutData, profileData } from '../data/portfolioData'

export function AboutOverlayContent() {
  return (
    <div className="max-w-[1220px] w-full mx-auto text-left space-y-6 md:space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-white/20 pb-4">
        <h2
          id="about-heading"
          className="font-serif italic text-[clamp(1.52rem,3.42vw,2.96rem)] leading-[1.24] tracking-[-0.015em] font-normal whitespace-nowrap"
          style={{
            '--gold-grad':
              'linear-gradient(176deg, #c6973a 0%, #f8e6ab 26%, #cf9d3e 50%, #fff3c9 66%, #d4a243 84%, #9a6f20 100%)',
            '--gold-shadow': '0 2px 3px rgba(0, 0, 0, 0.55)',
          }}
        >
          <MetallicText text="About Me" variant="gold" className="text-[1.18em]" />
        </h2>
        <span className="text-xs uppercase tracking-[0.22em] text-[#d6c4b3]">
          2023 — 2027 · AVAILABLE
        </span>
      </div>

      {/* Editorial Headline + Bio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <p className="font-serif italic text-[1.425rem] sm:text-[1.78rem] md:text-[2.14rem] leading-[1.2] !text-[#f5ebdd]">
            Engineering cloud-native systems with clarity, automation, and{' '}
            <span className="italic text-[#ffe28a]">reliability.</span>
          </p>

          <div className="font-serif italic space-y-3 text-base sm:text-lg leading-relaxed text-[#e7d6c1]">
            {aboutData.paragraphs.map((para, idx) => (
              <p key={idx} className="!text-[#e7d6c1]">
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* Technical Training Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bg-black/45 backdrop-blur-md border border-white/20 rounded-xl p-5 space-y-2">
            <p className="text-xs uppercase tracking-[0.16em] text-[#ffe28a] font-medium">
              Training · C++
            </p>
            <h3 className="font-sans not-italic text-base font-semibold text-[#f5ebdd]">
              Cipher Schools – C++
            </h3>
            <p className="text-xs sm:text-sm !text-[#d6c4b3] leading-relaxed">
              Advanced C++ programming focused on memory-efficient,
              performance-critical data structures and algorithms.
            </p>
          </div>
          <div className="bg-black/45 backdrop-blur-md border border-white/20 rounded-xl p-5 space-y-2">
            <p className="text-xs uppercase tracking-[0.16em] text-[#ffe28a] font-medium">
              Training · DSA
            </p>
            <h3 className="font-sans not-italic text-base font-semibold text-[#f5ebdd]">
              Cipher Schools – DSA
            </h3>
            <p className="text-xs sm:text-sm !text-[#d6c4b3] leading-relaxed">
              Comprehensive coverage of data structures and algorithms applied
              to real-world problem solving.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative w-full border-t border-hairline"
    >
      <ScrollExpand
        src={profileData.avatar}
        alt={profileData.fullName}
        title="About Me"
        scrollHint="Scroll to expand"
        startWidth={68}
        startHeight={52}
        startRadius={20}
        endRadius={0}
        mediaZoom={1.2}
        scrollDistance={0.85}
        holdDistance={0.3}
        smoothing={0.12}
        overlayScrim={0.78}
        useWindowScroll
      >
        <AboutOverlayContent />
      </ScrollExpand>
    </section>
  )
}
