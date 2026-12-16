import { useEffect, useRef } from 'react'

export default function HeroCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = window.innerWidth
    let height = window.innerHeight
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    // Monochrome 3D-shaded floating spheres ("moleculas" cluster inspired by propagande.studio)
    const spheres = Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2
      const ring = i % 3 === 0 ? 0.16 : i % 2 === 0 ? 0.28 : 0.38
      return {
        baseX: 0.5 + Math.cos(angle) * ring,
        baseY: 0.5 + Math.sin(angle * 1.15) * (ring * 0.72),
        r: i % 5 === 0 ? 44 : i % 3 === 0 ? 28 : 16 + (i % 4) * 5,
        speed: 0.0005 + (i % 5) * 0.00018,
        phase: i * 0.85,
        depth: 0.4 + (i % 4) * 0.25,
      }
    })

    const onMouseMove = (e) => {
      targetX = (e.clientX / width - 0.5) * 2
      targetY = (e.clientY / height - 0.5) * 2
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    const render = (time) => {
      mouseX += (targetX - mouseX) * 0.045
      mouseY += (targetY - mouseY) * 0.045

      ctx.clearRect(0, 0, width, height)

      // Subtle atmospheric center glow
      const bgGlow = ctx.createRadialGradient(
        width * 0.5 + mouseX * 40,
        height * 0.5 + mouseY * 40,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.55
      )
      bgGlow.addColorStop(0, 'rgba(255, 255, 255, 0.06)')
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bgGlow
      ctx.fillRect(0, 0, width, height)

      const scaleFactor = width < 768 ? 0.55 : 1

      // Subtle connecting hairline links between neighboring spheres
      ctx.lineWidth = 0.6
      const positions = spheres.map((s) => {
        const x =
          s.baseX * width +
          Math.sin(time * s.speed + s.phase) * 26 * scaleFactor +
          mouseX * 32 * s.depth
        const y =
          s.baseY * height +
          Math.cos(time * s.speed * 1.1 + s.phase) * 20 * scaleFactor +
          mouseY * 26 * s.depth
        return { x, y, r: s.r * scaleFactor, depth: s.depth }
      })

      for (let i = 0; i < positions.length; i++) {
        const a = positions[i]
        const b = positions[(i + 1) % positions.length]
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)'
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // Draw monochrome 3D-lit spheres
      for (const p of positions) {
        const grad = ctx.createRadialGradient(
          p.x - p.r * 0.32,
          p.y - p.r * 0.32,
          p.r * 0.08,
          p.x,
          p.y,
          p.r
        )
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.42 * p.depth})`)
        grad.addColorStop(0.45, `rgba(140, 140, 140, ${0.22 * p.depth})`)
        grad.addColorStop(1, 'rgba(18, 18, 18, 0.85)')

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
        ctx.lineWidth = 0.75
        ctx.stroke()
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-[100lvh] lg:h-[100svh] pointer-events-none z-0"
    />
  )
}
