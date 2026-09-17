"use client"

import * as React from "react"

/**
 * Magic Hour — a scroll-scrubbed video. Scroll owns the timeline: no autoplay,
 * ever. Progress through an internal scroller maps to a target frame, a
 * smoothDamp chases it, and the integer frame is applied to an all-keyframe
 * video's currentTime with seeks serialized so fast flicks skim instead of
 * queueing a backlog.
 *
 * Self-contained: Tailwind utilities only, no local imports, no CSS file. The
 * footage is remote by default — point the src props at your own all-intra
 * (GOP 1) MP4 to scrub something else.
 */

const DEFAULT_BASE = "https://kedhar.vercel.app/motion/magic-hour"

export type MagicHourProps = {
  /** Optional controlled scroll progress (0..1) from external scroll container. */
  progress?: number
  /** All-keyframe (GOP 1) MP4. Anything else seeks in lurches. */
  desktopSrc?: string
  /** Lighter cut served under 640px. Defaults to desktopSrc. */
  mobileSrc?: string
  /** Shown until the first frame is decodable, and instead of the video under reduced motion. */
  poster?: string
  /** Frame rate the video was encoded at — a wrong value means wrong seek targets. */
  fps?: number
  /** Screens of scroll travel. More pages = slower, finer scrub. */
  pages?: number
  /**
   * Explicit height. Everything inside is percentage-based, so this must be a
   * definite length — "100%" only works if every ancestor also has one, which
   * an installed page usually does not. Pass "100%" only when you know it does.
   */
  height?: string
  /** CSS aspect-ratio of the frame, e.g. "9 / 16" or "16 / 9". */
  aspectRatio?: string
  /** Clock readout endpoints, "HH:MM". Crossing midnight is fine. */
  clockStart?: string
  clockEnd?: string
  /** Hide the monospace clock / kelvin / frame chips. */
  readouts?: boolean
  /** Shown over the bottom edge until scrolling starts. Pass "" to drop it. */
  hint?: string
  alt?: string
  className?: string
  heroContent?: React.ReactNode
  phase1Content?: React.ReactNode
  phase2Content?: React.ReactNode
  children?: React.ReactNode
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** "HH:MM" to minutes since midnight. */
function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return ((((h || 0) * 60 + (m || 0)) % 1440) + 1440) % 1440
}

function formatClock(minutes: number) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  return reduced
}

/**
 * Scroll progress (0..1) of an internal scroll container. The component owns
 * its own scroller so it works inside any frame instead of depending on the
 * page scrollbar.
 */
function useScrollProgress<T extends HTMLElement>(scrollPages: number = 2.5) {
  const ref = React.useRef<T>(null)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    let frame = 0
    const read = () => {
      frame = 0
      const travel = Math.max(1, (scrollPages - 1) * el.clientHeight)
      setProgress(clamp(el.scrollTop / travel, 0, 1))
    }
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(read)
    }

    read()
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      el.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [scrollPages])

  return { ref, progress }
}

/** Critically-damped chase with a speed cap — the whole feel of the scrub. */
function smoothDamp(
  current: number,
  target: number,
  velocity: number,
  smoothTime: number,
  maxSpeed: number,
  deltaTime: number,
): [number, number] {
  const safeTime = Math.max(0.0001, smoothTime)
  const omega = 2 / safeTime
  const x = omega * deltaTime
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  const maxChange = maxSpeed * safeTime
  const change = clamp(current - target, -maxChange, maxChange)
  const limitedTarget = current - change
  const temp = (velocity + omega * change) * deltaTime
  let nextVelocity = (velocity - omega * temp) * decay
  let nextPosition = limitedTarget + (change + temp) * decay

  if ((target - current > 0) === (nextPosition > target)) {
    nextPosition = target
    nextVelocity = 0
  }
  return [nextPosition, nextVelocity]
}

type FrameAnimator = {
  setProgress(progress: number): void
  destroy(): void
}

function createFrameAnimator(options: {
  frameCount: number
  smoothTime?: number
  maxSpeed?: number
  render: (frame: number) => void
}): FrameAnimator {
  const frameCount = Math.max(1, Math.floor(options.frameCount))
  const smoothTime = options.smoothTime ?? 0.02
  const maxSpeed = options.maxSpeed ?? 500
  let position = 0
  let target = 0
  let velocity = 0
  let lastFrame = -1
  let lastTime = 0
  let raf = 0
  let destroyed = false

  const render = () => {
    const frame = Math.round(clamp(position, 0, frameCount - 1))
    if (frame !== lastFrame) {
      options.render(frame)
      lastFrame = frame
    }
  }

  const loop = (now: number) => {
    raf = 0
    if (destroyed) return
    const deltaTime = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60
    lastTime = now
    const [nextPosition, nextVelocity] = smoothDamp(
      position,
      target,
      velocity,
      smoothTime,
      maxSpeed,
      deltaTime,
    )
    position = nextPosition
    velocity = nextVelocity
    render()

    if (Math.abs(target - position) > 0.001 || Math.abs(velocity) > 0.001) {
      raf = requestAnimationFrame(loop)
    }
  }

  render()

  return {
    setProgress(progress: number) {
      target = clamp(progress, 0, 1) * (frameCount - 1)
      if (!raf && !destroyed) raf = requestAnimationFrame(loop)
    },
    destroy() {
      destroyed = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    },
  }
}

/** Small monospace camera-style chip the readouts hang on. */
function Readout({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 border border-border bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-foreground/70">
      {children}
    </span>
  )
}

/** Lightweight 120 FPS ambient particle layer (glowing sunset embers & lunar stardust) */
function AtmosphericParticles({ progress }: { progress: number }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const progressRef = React.useRef(progress)
  progressRef.current = progress

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let rafId = 0
    let width = (canvas.width = canvas.offsetWidth)
    let height = (canvas.height = canvas.offsetHeight)

    const onResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.offsetWidth
      height = canvas.height = canvas.offsetHeight
    }
    window.addEventListener("resize", onResize)

    // 42 delicate glowing particles
    const particleCount = 42
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.6,
      speedX: (Math.random() - 0.5) * 0.35,
      speedY: -Math.random() * 0.5 - 0.15,
      alpha: Math.random() * 0.55 + 0.2,
      pulseSpeed: Math.random() * 0.03 + 0.015,
      phase: Math.random() * Math.PI * 2,
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const currentProgress = progressRef.current
      const isMoon = currentProgress > 0.4
      // Amber embers for Sun (Phase 1), Neon cyan stardust for Moon (Phase 2)
      const r = isMoon ? 120 : 255
      const g = isMoon ? 220 : 135
      const b = isMoon ? 255 : 35

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i]
        p.x += p.speedX
        p.y += p.speedY
        p.phase += p.pulseSpeed

        if (p.y < -10) {
          p.y = height + 10
          p.x = Math.random() * width
        }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10

        const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase))
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${currentAlpha})`
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.8)`
        ctx.shadowBlur = p.size * 3.5
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      style={{ mixBlendMode: "screen" }}
    />
  )
}

const TOTAL_FRAMES = 59

export default function MagicHour({
  progress: externalProgress,
  desktopSrc = "/magic-bg.mp4",
  mobileSrc,
  poster = "/magic-poster.jpg",
  fps = 60,
  pages = 1.7,
  height = "100svh",
  aspectRatio = "auto",
  clockStart = "18:30",
  clockEnd = "06:12",
  readouts = false,
  hint = "",
  alt = "Cinematic video scroll",
  className = "",
  heroContent,
  phase1Content,
  phase2Content,
  children,
}: MagicHourProps) {
  const isControlled = typeof externalProgress === "number"
  const reduced = usePrefersReducedMotion()
  const internal = useScrollProgress<HTMLDivElement>(pages)
  const ref = internal.ref
  const progress = isControlled ? clamp(externalProgress, 0, 1) : internal.progress
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const framesRef = React.useRef<HTMLImageElement[]>([])
  const currentFrameRef = React.useRef(0)
  const animatorRef = React.useRef<FrameAnimator | null>(null)
  const [ready, setReady] = React.useState(false)

  // Draw a specific frame to canvas with object-cover fit
  const drawFrame = React.useCallback((frameIndex: number) => {
    currentFrameRef.current = frameIndex
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Find the requested image, or fallback to the closest available frame
    let img = framesRef.current[frameIndex]
    if (!img || !img.complete || img.naturalWidth === 0) {
      img = framesRef.current.find((f) => f && f.complete && f.naturalWidth > 0) as HTMLImageElement
    }
    if (!img) return

    const cWidth = canvas.width
    const cHeight = canvas.height
    const iWidth = img.naturalWidth || 3840
    const iHeight = img.naturalHeight || 2160

    const scale = Math.max(cWidth / iWidth, cHeight / iHeight)
    const w = iWidth * scale
    const h = iHeight * scale
    const x = (cWidth - w) / 2
    const y = (cHeight - h) / 2

    ctx.drawImage(img, x, y, w, h)
  }, [])

  // Resize canvas according to device pixel ratio
  const resizeCanvas = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "medium"
    }
    drawFrame(currentFrameRef.current)
  }, [drawFrame])

  // Preload all 59 WebP frames on mount for 120 FPS instant canvas scrubbing
  React.useEffect(() => {
    if (reduced) return

    const loadedImages: HTMLImageElement[] = new Array(TOTAL_FRAMES)
    framesRef.current = loadedImages

    // Load Frame 1 first for instant visual display
    const firstImg = new Image()
    firstImg.src = `/frames/frame_001.webp`
    firstImg.onload = () => {
      loadedImages[0] = firstImg
      resizeCanvas()
      setReady(true)
    }

    // Preload remaining frames in background
    for (let i = 2; i <= TOTAL_FRAMES; i++) {
      const img = new Image()
      const idx = i - 1
      const numStr = String(i).padStart(3, "0")
      img.src = `/frames/frame_${numStr}.webp`
      img.onload = () => {
        loadedImages[idx] = img
      }
    }

    // Initialize 120 FPS Canvas Frame Animator
    animatorRef.current = createFrameAnimator({
      frameCount: TOTAL_FRAMES,
      smoothTime: 0.02, // Ultra-fast response
      maxSpeed: 800,
      render: (frame) => {
        drawFrame(frame)
      },
    })

    window.addEventListener("resize", resizeCanvas)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      animatorRef.current?.destroy()
      animatorRef.current = null
    }
  }, [reduced, resizeCanvas, drawFrame])

  React.useEffect(() => {
    animatorRef.current?.setProgress(progress)
  }, [progress])

  // Direct instant scroll listener for zero-latency 120 FPS scrubbing (uncontrolled mode only)
  React.useEffect(() => {
    if (isControlled) return
    const el = ref.current
    if (!el) return

    const handleScrollDirect = () => {
      const travel = Math.max(1, (pages - 1) * el.clientHeight)
      const p = clamp(el.scrollTop / travel, 0, 1)
      animatorRef.current?.setProgress(p)
    }

    el.addEventListener("scroll", handleScrollDirect, { passive: true })
    return () => el.removeEventListener("scroll", handleScrollDirect)
  }, [pages, isControlled])

  const start = toMinutes(clockStart)
  const span = (toMinutes(clockEnd) - start + 1440) % 1440 || 1440
  const kelvin = Math.round(2400 + 3200 * Math.sin(clamp(progress, 0, 1) * Math.PI))
  const frame = Math.round(progress * (TOTAL_FRAMES - 1))

  const p1 = phase1Content ?? heroContent
  // Phase 1 (Left-centered Hero): fades out smoothly between 0 and 0.35
  const p1Opacity = Math.max(0, 1 - progress * 2.8)
  const p1TranslateY = -progress * 40
  const p1TranslateX = -progress * 25
  const p1Interactive = progress < 0.2

  // Phase 2 (About Me): fades in smoothly as the moon rises between 0.35 and 0.75
  const p2Factor = clamp((progress - 0.35) / 0.35, 0, 1)
  const p2Opacity = p2Factor
  const p2TranslateY = (1 - p2Factor) * 25
  const p2Interactive = progress > 0.45

  if (reduced) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center gap-4 px-6 py-8 ${className}`}
        style={{ height }}
      >
        <img
          src={poster}
          alt={alt}
          className="h-[75%] w-auto border border-border object-contain"
        />
        <p className="max-w-sm text-center text-xs leading-relaxed text-foreground/50">
          Reduced motion: the scene holds still. With motion enabled, scrolling
          scrubs the whole sequence.
        </p>
      </div>
    )
  }

  const stageContent = (
    <>
      {/* 120 FPS Hardware-Accelerated 4K Canvas Background (Edge-to-edge, vibrant & fully visible) */}
      <div className="relative h-full w-full max-w-full overflow-hidden bg-black">
        {/* Poster fallback before canvas mounts */}
        <img
          src="/frames/frame_001.webp"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full max-w-none object-cover"
          style={{ opacity: ready ? 0 : 1 }}
        />
        {/* 120 FPS High-Performance 4K Canvas with Cinema Grade Contrast */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full max-w-none object-cover transition-opacity duration-200"
          style={{
            opacity: ready ? 1 : 0,
            filter: progress < 0.4
              ? "contrast(1.08) saturate(1.12) brightness(1.01)"
              : "contrast(1.14) saturate(1.18) brightness(1.02)",
          }}
        />

        {/* Volumetric Celestial Light Halo (Natural sunset warmth & celestial lunar rim aura) */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: progress < 0.4
              ? "radial-gradient(circle at 56% 46%, rgba(255, 110, 20, 0.24) 0%, rgba(255, 60, 0, 0.08) 35%, transparent 68%)"
              : "radial-gradient(circle at 58% 50%, transparent 20%, rgba(60, 180, 255, 0.16) 52%, transparent 74%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Cinematic Atmospheric Night Falloff (Seamless edge-to-edge scene lighting, ZERO boxes) */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            opacity: progress > 0.35 ? 1 : 0,
            background: "linear-gradient(90deg, rgba(0, 0, 0, 0.74) 0%, rgba(0, 0, 0, 0.48) 32%, rgba(0, 0, 0, 0.12) 52%, transparent 72%)",
          }}
        />

        {/* Anamorphic Horizontal Light Streak (Hollywood Sci-Fi aesthetic) */}
        <div
          className="absolute inset-x-0 pointer-events-none transition-all duration-700"
          style={{
            top: progress < 0.4 ? "46%" : "48%",
            height: "1.5px",
            background: progress < 0.4
              ? "linear-gradient(90deg, transparent 0%, rgba(255, 120, 30, 0.45) 50%, transparent 100%)"
              : "linear-gradient(90deg, transparent 0%, rgba(130, 230, 255, 0.55) 50%, transparent 100%)",
            filter: "blur(1px)",
            opacity: 0.65,
          }}
        />

        {/* Ambient Atmospheric Ember/Stardust Particle Layer */}
        <AtmosphericParticles progress={progress} />

        {/* Cinematic 35mm Vignette (Preserves central glow, frames silhouette & car) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, transparent 50%, rgba(0, 0, 0, 0.52) 100%)",
          }}
        />

        {/* Ultra-subtle bottom vignette only for dock legibility */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
      </div>

      {/* Phase 1: Vertically Centered on the Left Side */}
      {p1 && (
        <div
          className="absolute inset-0 z-20 pointer-events-none transition-transform duration-75"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            paddingLeft: 'clamp(1.5rem, 5vw, 6rem)',
            paddingRight: '1rem',
            opacity: p1Opacity,
            transform: `translate3d(${p1TranslateX}px, ${p1TranslateY}px, 0)`,
            pointerEvents: p1Interactive ? 'auto' : 'none',
          }}
        >
          {p1}
        </div>
      )}

      {/* Phase 2: High-Visibility About Me (Floats directly over moon background) */}
      {phase2Content && (
        <div
          className="absolute inset-0 z-20 pointer-events-none transition-transform duration-75"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            paddingLeft: 'clamp(1.5rem, 5vw, 6rem)',
            paddingRight: '1rem',
            opacity: p2Opacity,
            transform: `translate3d(0, ${p2TranslateY}px, 0)`,
            pointerEvents: p2Interactive ? 'auto' : 'none',
          }}
        >
          {phase2Content}
        </div>
      )}

      {readouts && (
        <div className="absolute bottom-6 flex w-full max-w-[15rem] items-center justify-between gap-3 z-20">
          <Readout>{formatClock(start + progress * span)}</Readout>
          <Readout>{kelvin}K</Readout>
          <Readout>
            f{String(frame + 1).padStart(3, "0")}
            {frameCount ? `/${frameCount}` : ""}
          </Readout>
        </div>
      )}

      {children}

      {hint && progress < 0.05 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex flex-col items-center justify-center gap-1.5 animate-bounce">
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/75 drop-shadow">
            {hint}
          </span>
          <svg className="w-3.5 h-3.5 text-white/75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      )}
    </>
  )

  if (isControlled) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        {stageContent}
      </div>
    )
  }

  return (
    <div className={`relative w-full ${className}`} style={{ height }}>
      <div
        ref={ref}
        id="home-scroll-container"
        tabIndex={0}
        role="region"
        aria-label="Scroll to scrub the sequence"
        className="h-full w-full overflow-y-auto overscroll-contain outline-none focus-visible:outline-none"
      >
        {/* Spacer defines scroll travel distance */}
        <div className="w-full relative" style={{ height: `${pages * 100}%` }}>
          <div
            className="sticky top-0 relative flex flex-col items-center justify-center p-0 m-0 w-full overflow-hidden"
            style={{ height: `${100 / pages}%`, minHeight: "100vh" }}
          >
            {stageContent}
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}
