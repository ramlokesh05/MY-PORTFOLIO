import { useEffect, useRef } from 'react'

export default function Cursor() {
  const cursor = useRef(null)
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches) return
    const node = cursor.current
    const root = document.documentElement
    const ring = node.querySelector('.ring')
    const word = document.querySelector('.wordmark')
    const letters = Array.from(word.querySelectorAll('.letter'), element => ({
      element, displacement: 0, velocity: 0, center: 0,
    }))
    let frame, last = 0, x = 0, y = 0, cx = 0, cy = 0, active = false
    let overName = false, bounds
    function measure() {
      bounds = word.getBoundingClientRect()
      const row = letters[0].element.parentElement
      for (const item of letters) {
        item.center = bounds.x + bounds.width * (item.element.offsetLeft + item.element.offsetWidth/2) / row.offsetWidth
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(word)
    observer.observe(letters[0].element.parentElement)
    measure()
    function animate(now) {
      // A short spring on each glyph lets the wave settle after a rapid sweep.
      const dt = Math.min(1.5, (now - last) / 16.67)
      last = now
      const dx = x - cx, dy = y - cy
      const speed = Math.hypot(dx, dy)
      const catchup = 1 - .78 ** dt
      cx += dx * catchup
      cy += dy * catchup
      const stretch = Math.min(.75, speed / 175)
      ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) rotate(' +
        Math.atan2(dy,dx) + 'rad) scale(' + (1 + stretch) + ',' + (1 - stretch*.42) + ')'
      let moving = speed > .2
      if (overName) {
        word.style.setProperty('--pointer', 100 * (cx - bounds.x) / bounds.width + '%')
        word.style.setProperty('--heat', Math.min(1, speed/110))
      }
      for (const item of letters) {
        const d = (item.center - cx) / bounds.width
        const influence = overName ? Math.exp(-d*d*78) : 0
        const target = influence * ((cy - bounds.y)/bounds.height - .58 + dy*.002)
        item.velocity += (target - item.displacement) * .15 * dt
        item.velocity *= .74 ** dt
        item.displacement += item.velocity * dt
        const { style } = item.element
        style.setProperty('--bend', item.displacement * .43 + 'em')
        style.setProperty('--tilt', (d*influence*82 + item.velocity*25) + 'deg')
        style.setProperty('--stretch', 1 + influence * .12)
        if (Math.abs(item.velocity) + Math.abs(item.displacement - target) > .001) moving = true
      }
      frame = moving ? requestAnimationFrame(animate) : null
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(animate)
    }
    function leave() {
      root.classList.remove('custom-cursor')
      active = overName = false
      word.style.setProperty('--heat', 0)
      wake()
    }
    function move(event) {
      if (event.pointerType !== 'mouse' || event.target.closest('dialog')) return leave()
      x = event.clientX
      y = event.clientY
      if (!active) {
        cx = x
        cy = y
        active = true
        root.classList.add('custom-cursor')
      }
      const target = event.target.closest('a, button, summary')
      node.dataset.mode = target?.matches('.preview') ? 'play' : target ? 'link' : 'point'
      node.style.setProperty('--x', x + 'px')
      node.style.setProperty('--y', y + 'px')
      overName = !!event.target.closest('.wordmark')
      if (overName) bounds = word.getBoundingClientRect()
      else word.style.setProperty('--heat', 0)
      wake()
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    window.addEventListener('scroll', leave)
    return () => {
      root.classList.remove('custom-cursor')
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
      window.removeEventListener('scroll', leave)
    }
  }, [])
  return <div className="cursor" ref={cursor} aria-hidden="true"><i className="ring" /><i className="dot" /></div>
}
