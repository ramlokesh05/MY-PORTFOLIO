import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import Folder from '../components/Folder'
import MetallicText from '../components/MetallicText'
import { certificationsData } from '../data/portfolioData'

const MotionDiv = motion.div

const FAN_ANGLES = [-1.4, 1.1, -0.9]

function buildCertFolders() {
  const microsoft = certificationsData.filter((c) => c.issuer === 'Microsoft')
  const oracle = certificationsData.filter((c) => c.issuer === 'Oracle')
  const cipher = certificationsData.filter((c) => c.issuer === 'Cipher Schools')

  return [
    {
      id: 'microsoft',
      title: 'Microsoft',
      subtitle: 'Azure Cloud Administration & Governance',
      tabLabel: 'Microsoft',
      lightColor: '#2d577c',
      darkColor: '#6ca3d6',
      certs: microsoft,
    },
    {
      id: 'oracle',
      title: 'Oracle Cloud',
      subtitle: 'OCI Foundations, AI & Data Platform',
      tabLabel: 'Oracle',
      lightColor: '#7c5633',
      darkColor: '#c99a38',
      certs: oracle,
    },
    {
      id: 'cipher',
      title: 'Cipher Schools',
      subtitle: 'Data Structures, C++ & Version Control',
      tabLabel: 'Cipher',
      lightColor: '#4a413b',
      darkColor: '#8d837b',
      certs: cipher,
    },
  ]
}

export default function Certifications() {
  const folderRefs = useRef({})
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  )
  const [viewportMode, setViewportMode] = useState(() => {
    if (typeof window === 'undefined') return 'desktop'
    if (window.innerWidth < 640) return 'mobile'
    if (window.innerWidth < 1024 || window.innerHeight < 780) return 'compact'
    return 'desktop'
  })
  const [activeSelection, setActiveSelection] = useState(null)

  const folderGroups = useMemo(() => buildCertFolders(), [])
  const activeFolderId = activeSelection?.id ?? null
  const activeGroup = useMemo(
    () => folderGroups.find((g) => g.id === activeFolderId) ?? null,
    [folderGroups, activeFolderId]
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
    const updateViewport = () => {
      if (window.innerWidth < 640) setViewportMode('mobile')
      else if (window.innerWidth < 1024 || window.innerHeight < 780)
        setViewportMode('compact')
      else setViewportMode('desktop')
    }
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  useEffect(() => {
    if (!activeFolderId) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveSelection(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeFolderId])

  const selectFolder = (groupId) => {
    const node = folderRefs.current[groupId]
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800
    let dx = 0
    let dy = 0
    if (node) {
      const rect = node.getBoundingClientRect()
      dx = rect.left + rect.width / 2 - vw / 2
      dy = rect.top + rect.height / 2 - vh / 2
    }
    setActiveSelection({ id: groupId, dx, dy, isSmallScreen: vw < 640 })
  }

  const folderSize =
    viewportMode === 'mobile' ? 0.72 : viewportMode === 'compact' ? 0.92 : 1.06

  const activeAccent = activeGroup
    ? isDark
      ? activeGroup.darkColor
      : activeGroup.lightColor
    : '#0099ff'

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative w-full overflow-hidden border-t border-hairline bg-canvas"
    >
      {/* Matte Venetian Plaster Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.48] dark:opacity-[0.08] dark:invert"
        style={{
          backgroundImage: 'url("./images/tex-plaster.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Top Section Header Bar */}
      <MotionDiv
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full px-6 md:px-12 py-6 md:py-8 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-hairline"
      >
        <h2
          id="certifications-heading"
          className="font-serif italic text-[clamp(1.25rem,2.9vw,2.7rem)] leading-[1.2] tracking-[-0.015em] font-normal whitespace-nowrap"
        >
          <MetallicText text="Certifications" variant="gold" className="text-[1.18em]" />
        </h2>
        <span className="text-[11px] md:text-xs uppercase tracking-[0.22em] text-muted">
          Verified Credentials · Click a folder to inspect
        </span>
      </MotionDiv>

      {/* Full-Width 3-Column Issuer Folders */}
      <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-3">
        {folderGroups.map((group, idx) => {
          const folderColor = isDark ? group.darkColor : group.lightColor
          const folderItems = group.certs.map((cert) => ({
            image: cert.image,
            title: cert.title,
            alt: cert.fullTitle,
          }))

          const borderClass =
            idx < folderGroups.length - 1
              ? 'border-b md:border-b-0 md:border-r border-hairline'
              : ''

          return (
            <div
              key={group.id}
              onClick={() => selectFolder(group.id)}
              className={`group relative flex flex-col justify-between p-6 sm:p-8 md:px-10 md:py-10 min-h-[340px] md:min-h-[420px] cursor-pointer transition-colors hover:bg-surface/60 ${borderClass}`}
            >
              {/* Folder Header */}
              <div className="flex items-baseline justify-between gap-2 w-full">
                <h3 className="font-serif italic text-xl md:text-2xl text-ink font-normal group-hover:text-accent transition-colors">
                  {group.title}
                </h3>
                <span className="text-xs uppercase tracking-[0.18em] text-muted shrink-0">
                  {group.certs.length === 1
                    ? '1 certificate'
                    : `${group.certs.length} certificates`}
                </span>
              </div>

              {/* Interactive Glass Folder with Certificate Files Inside */}
              <div
                ref={(el) => {
                  folderRefs.current[group.id] = el
                }}
                className="flex-1 flex items-center justify-center py-6"
              >
                <Folder
                  label={group.tabLabel}
                  items={folderItems}
                  mode="flap"
                  variant="glass"
                  layout="spread"
                  color={folderColor}
                  paperColor={isDark ? '#f7f2ea' : '#fffdf9'}
                  tabPosition="right"
                  size={folderSize}
                  frost={0.22}
                  tilt={0.65}
                  bounce={0.42}
                  speed={1}
                  peek
                  intro
                  open={activeFolderId === group.id}
                  draggable={false}
                  zoomOnClick={false}
                  closeOnOutsideClick={false}
                  theme={isDark ? 'dark' : 'light'}
                  onOpenChange={(nextOpen) => {
                    if (nextOpen) selectFolder(group.id)
                  }}
                />
              </div>

              {/* Bottom Preview Strip */}
              <div className="flex items-center justify-between gap-2 w-full">
                <p className="text-xs text-muted truncate">
                  {group.certs.map((c) => c.title).join(' · ')}
                </p>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted/75 group-hover:text-accent transition-colors shrink-0">
                  Open →
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Liquid Glass Blur Backdrop + Certificates Emerging Out of Folder */}
      <AnimatePresence>
        {activeGroup && (
          <MotionDiv
            key="cert-liquid-glass-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setActiveSelection(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeGroup.title} certificates`}
            className="fixed inset-0 z-[60] flex flex-col justify-between p-4 sm:p-8 md:p-10 overflow-y-auto bg-white/40 dark:bg-[#0d0a08]/55 backdrop-blur-[28px] backdrop-saturate-[1.9]"
          >
            {/* Liquid Glass Caustic Specular Layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 overflow-hidden"
            >
              <div
                className="absolute -inset-24 opacity-45 dark:opacity-35 transition-colors duration-500"
                style={{
                  background: `radial-gradient(62% 52% at 50% 42%, ${activeAccent}38 0%, rgba(255,255,255,0.28) 44%, transparent 78%)`,
                }}
              />
              <div
                className="absolute inset-0 opacity-65 dark:opacity-30"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0.18) 72%, rgba(255,255,255,0.04) 100%)',
                }}
              />
            </div>

            {/* Liquid Glass Top Toolbar */}
            <MotionDiv
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-[1220px] mx-auto flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-white/60 dark:bg-[#1a1511]/65 backdrop-blur-xl border border-white/80 dark:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]"
            >
              <div className="space-y-0.5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-semibold">
                  {activeGroup.subtitle}
                </p>
                <h3 className="font-serif italic text-2xl sm:text-3xl text-ink font-normal">
                  {activeGroup.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {folderGroups.map((tab) => {
                  const active = tab.id === activeGroup.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => selectFolder(tab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors backdrop-blur-md ${
                        active
                          ? 'bg-ink text-surface border-ink shadow-sm'
                          : 'bg-white/65 dark:bg-white/10 border-white/70 dark:border-white/20 text-ink hover:border-accent hover:text-accent'
                      }`}
                    >
                      {tab.tabLabel}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => setActiveSelection(null)}
                  aria-label="Close certificates folder"
                  className="ml-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/15 border border-white/90 dark:border-white/25 text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors shadow-sm"
                >
                  Close <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </MotionDiv>

            {/* Certificate Files Sliding Smoothly Out of Clicked Folder */}
            <AnimatePresence mode="wait">
              <div
                key={activeGroup.id}
                onClick={(e) => e.stopPropagation()}
                className={`relative z-10 w-full mx-auto my-auto py-8 grid gap-6 md:gap-8 items-stretch ${
                  activeGroup.certs.length === 1
                    ? 'max-w-[540px] grid-cols-1'
                    : activeGroup.certs.length === 2
                      ? 'max-w-[960px] grid-cols-1 md:grid-cols-2'
                      : 'max-w-[1240px] grid-cols-1 md:grid-cols-3'
                }`}
              >
                {activeGroup.certs.map((cert, idx) => {
                  const restTilt = FAN_ANGLES[idx % FAN_ANGLES.length]
                  const cols = activeGroup.certs.length
                  const approxStepX = activeSelection?.isSmallScreen ? 0 : 360
                  const slotOffsetX = (idx - (cols - 1) / 2) * approxStepX
                  const fromX = (activeSelection?.dx ?? 0) - slotOffsetX
                  const fromY = activeSelection?.dy ?? 0

                  return (
                    <MotionDiv
                      key={cert.id}
                      initial={{
                        opacity: 0,
                        x: fromX,
                        y: fromY,
                        scale: 0.28,
                        rotate: 0,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                        rotate: restTilt,
                      }}
                      exit={{
                        opacity: 0,
                        x: fromX * 0.75,
                        y: fromY * 0.75,
                        scale: 0.3,
                        transition: {
                          duration: 0.24,
                          ease: [0.4, 0, 1, 1],
                        },
                      }}
                      whileHover={{
                        y: -8,
                        scale: 1.02,
                        rotate: 0,
                        transition: { type: 'spring', stiffness: 320, damping: 22 },
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 220,
                        damping: 24,
                        delay: idx * 0.055,
                      }}
                      className="relative rounded-2xl bg-white/85 dark:bg-[#1d1713]/85 backdrop-blur-xl text-[#2c190e] dark:text-[#f5ebdd] border border-white/95 dark:border-white/20 shadow-[0_24px_60px_rgba(15,20,30,0.16),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)] p-5 sm:p-6 flex flex-col justify-between gap-4"
                    >
                      {/* Real Certificate Image */}
                      {cert.image && (
                        <div className="aspect-[16/11] w-full rounded-xl overflow-hidden bg-white border border-black/10 shadow-sm">
                          <img
                            src={cert.image}
                            alt={cert.fullTitle}
                            className="w-full h-full object-contain bg-white"
                          />
                        </div>
                      )}

                      {/* Certificate Details */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
                          <span className="font-semibold text-accent">
                            {cert.issuer}
                          </span>
                          <span className="text-[#7a5c48] dark:text-[#cbb6a4]">
                            {cert.date}
                          </span>
                        </div>

                        <h4 className="font-serif italic text-xl md:text-2xl leading-[1.2] text-[#2c190e] dark:text-[#f5ebdd] font-normal">
                          {cert.fullTitle}
                        </h4>

                        <p className="text-xs sm:text-sm leading-relaxed text-[#5c3d28] dark:text-[#e2d2c0]">
                          {cert.desc}
                        </p>
                      </div>

                      {cert.verifyUrl && (
                        <div className="pt-3 border-t border-[#362015]/10 dark:border-white/12 flex items-center justify-between">
                          <a
                            href={cert.verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link text-xs sm:text-sm font-medium !text-[#2c190e] dark:!text-[#f5ebdd]"
                          >
                            Verify Credential <ArrowUpRight className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                    </MotionDiv>
                  )
                })}
              </div>
            </AnimatePresence>

            {/* Bottom Dismissal Hint */}
            <p className="relative z-10 text-center text-xs uppercase tracking-[0.2em] text-ink/70 pb-1">
              Click anywhere outside or press Esc to close
            </p>
          </MotionDiv>
        )}
      </AnimatePresence>
    </section>
  )
}
