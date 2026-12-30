import { useEffect, useRef } from 'react'

const tau = 2 * Math.PI
const ease = value => {
  const x = Math.max(0, Math.min(1, value))
  return x * x * (3 - 2 * x)
}

// One winding band of fine metallic strands. The opening travels through
// the band. In the footer the viewer can tilt it around the contact link.
export default function Orbit({ opening = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const host = canvas.parentElement
    const start = performance.now()
    let frame, last = 0, w, h, scale, visible = false
    let x = 0, y = 0, targetX = 0, targetY = 0
    const move = e => {
      const bounds = host.getBoundingClientRect()
      targetX = (e.clientX - bounds.left) / bounds.width - .5
      targetY = (e.clientY - bounds.top) / bounds.height - .5
    }
    const reset = () => { targetX = targetY = 0 }
    const draw = now => {
      if (!visible) return
      const time = still.matches ? 0 : (now - start) / 1000
      const flight = opening ? ease((time - 1.14) / .93) : 0
      if (!still.matches && flight < 1) frame = requestAnimationFrame(draw)
      if (!opening && now - last < 23 && !still.matches) return
      last = now
      x += (targetX - x) * .12
      y += (targetY - y) * .12
      const phase = opening ? time * .83 + 2.6 * ease(time/1.48) : time * .32
      const radius = scale * (opening ? .265 + .27 * (1 - ease(time/.83)) : .35)
      const burst = flight * Math.hypot(w,h)
      const r = radius + burst
      ctx.clearRect(-w/2,-h/2,w,h)
      ctx.save()
      if (opening) {
        ctx.fillStyle = '#07050d'
        ctx.fillRect(-w/2,-h/2,w,h)
        const glow = ctx.createRadialGradient(0,0,.3*r,0,0,2*r)
        glow.addColorStop(0,'#130e21')
        glow.addColorStop(.34,'#47213e')
        glow.addColorStop(.67,'#1b0e29')
        glow.addColorStop(1,'#07050d')
        ctx.fillStyle = glow
        ctx.fillRect(-w/2,-h/2,w,h)
        if (flight > 0) {
          // This is a real aperture onto the live hero, including its cursor.
          ctx.globalCompositeOperation = 'destination-out'
          const hole = burst * 1.04
          const feather = ctx.createRadialGradient(0,0,hole*.82,0,0,hole)
          feather.addColorStop(0,'#000')
          feather.addColorStop(1,'#0000')
          ctx.fillStyle = feather
          ctx.fillRect(-w/2,-h/2,w,h)
        }
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.rotate(phase*.28 + x*.62)
      const metal = ctx.createConicGradient(-phase*.46,0,0)
      const foil = ['#fa8650','#fff4c5','#9d4a21','#5a32c6','#efcdff','#41288b',
        '#964c40','#ffda89','#fff9ec','#7845d1','#f77b68','#fa8650']
      foil.forEach((color,i) => metal.addColorStop(i/(foil.length-1), color))
      ctx.strokeStyle = metal
      // Cache the circular samples once per frame for all the filaments.
      const samples = []
      for(let i=0; i<=144; i++) {
        const a = tau*i/144
        samples.push([Math.cos(a),Math.sin(a),a*3+phase,Math.cos(a*2-phase*.57)])
      }
      const count = opening ? 68 : 48
      const intensity = opening ? ease(time/.32)*(1-flight) : 1
      for (let k=0; k<count; k++) {
        const a = k*tau/count
        const tilt = .76 + Math.sin(phase + a)*.11 + y*.32
        ctx.beginPath()
        for(const [cx,cy,wave,fold] of samples) {
          const winding = wave+a
          const z = .26*Math.sin(winding)
          const radial = (1+.235*Math.cos(winding)+.047*fold)/(1-.45*z)
          ctx.lineTo(r*cx*radial,r*(cy*radial*tilt+z*.71))
        }
        ctx.closePath()
        ctx.globalAlpha = intensity * (.09 + .18*Math.pow(Math.cos(a+phase),8))
        ctx.lineWidth = (k%8 === 0 ? 1.55 : .67) * Math.max(.9,scale/740)
        ctx.stroke()
      }
      ctx.restore()
    }
    const resume = () => {
      cancelAnimationFrame(frame)
      last = -100
      draw(performance.now())
    }
    const resize = new ResizeObserver(() => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      scale = Math.min(w,h)
      const ratio = Math.min(devicePixelRatio,2,Math.sqrt(1900000/(w*h)))
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
      ctx.setTransform(ratio,0,0,ratio,canvas.width/2,canvas.height/2)
      resume()
    })
    const observe = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (w && h) resume()
    })
    observe.observe(canvas)
    resize.observe(canvas)
    still.addEventListener('change',resume)
    if (!opening) {
      host.addEventListener('pointermove',move)
      host.addEventListener('pointerleave',reset)
    }
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observe.disconnect()
      still.removeEventListener('change',resume)
      host.removeEventListener('pointermove',move)
      host.removeEventListener('pointerleave',reset)
    }
  }, [opening])
  return <canvas className="orbit" aria-hidden="true" ref={ref} />
}
