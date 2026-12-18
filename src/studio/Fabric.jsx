import { useEffect, useRef } from 'react'
import fragment from './fabric.frag?raw'

function createSurface(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) return null

  const program = gl.createProgram()
  function attach(kind, source) {
    const shader = gl.createShader(kind)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 vertex; void main(){gl_Position=vec4(vertex,0.,1.);}')
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
  const index = gl.getAttribLocation(program, 'vertex')
  gl.enableVertexAttribArray(index)
  gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0)
  const uniform = (name) => gl.getUniformLocation(program, name)
  const size = uniform('size'), pitch = uniform('pitch'), time = uniform('time')
  const pointer = uniform('mouse'), fade = uniform('fade')

  return {
    resize() {
      const ratio = Math.min(devicePixelRatio, 1.5, 2200 / canvas.clientWidth)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height)
      gl.uniform1f(pitch, Math.max(5 * ratio, canvas.width / 240))
    },
    draw(seconds, x, y, progress) {
      gl.uniform1f(time, seconds)
      gl.uniform2f(pointer, x, y)
      gl.uniform1f(fade, progress)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}

// Reuse the same fine grain on the reel, photography and non-WebGL fallback.
function grain(mask = false) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const context = tile.getContext('2d')
  const pixels = context.createImageData(256, 256)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const ink = Math.random() * 255
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = ink
    pixels.data[i + 3] = mask && ink < 40 ? 0 : 255
  }
  context.putImageData(pixels, 0, 0)
  return 'url(' + tile.toDataURL() + ')'
}

export default function Fabric({ reduced }) {
  const canvas = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    if (!root.style.getPropertyValue('--grain')) {
      root.style.setProperty('--grain', grain())
      root.style.setProperty('--ink', grain(true))
    }
    const element = canvas.current
    let surface = createSurface(element)
    let frame, start = performance.now(), last = -100
    let x = .5, y = .5, targetX = x, targetY = y, progress = 0
    let visible = false
    const point = (event) => {
      targetX = event.clientX / innerWidth
      targetY = event.clientY / innerHeight
    }
    function draw(now) {
      if (!visible || !surface) return
      if (!reduced) frame = requestAnimationFrame(draw)
      if (!reduced && now - last < (progress >= 1 ? 49 : 31)) return
      last = now
      x += (targetX - x) * .07
      y += (targetY - y) * .07
      surface.draw(reduced ? 0 : (now - start) / 1000, x, y, progress)
    }
    function updateScroll() {
      progress = Math.max(0, Math.min(1, scrollY / innerHeight * 1.4))
      if (!surface) element.parentNode.style.setProperty('--shade', progress)
      else if (reduced) draw(performance.now())
    }
    function resize() {
      element.hidden = !surface
      surface?.resize()
      updateScroll()
    }
    function lost(event) {
      event.preventDefault()
      cancelAnimationFrame(frame)
      surface = null
      resize()
    }
    function restore() {
      surface = createSurface(element)
      resize()
      cancelAnimationFrame(frame)
      draw(performance.now())
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      // Avoid displaying a cleared drawing buffer after an offscreen resize.
      if (visible) last = -100
      draw(performance.now())
    })
    observer.observe(element.parentNode)
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', updateScroll)
    if (!reduced) window.addEventListener('pointermove', point)
    element.addEventListener('webglcontextlost', lost)
    element.addEventListener('webglcontextrestored', restore)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('pointermove', point)
      element.removeEventListener('webglcontextlost', lost)
      element.removeEventListener('webglcontextrestored', restore)
      surface?.destroy()
    }
  }, [reduced])

  return <div aria-hidden="true" className="fabric"><div><canvas ref={canvas} /></div></div>
}
