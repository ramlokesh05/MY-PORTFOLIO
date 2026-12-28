// Bake the filaments once. Scale, grain, initials and typography remain responsive.
import { createRequire } from 'node:module'
import { once } from 'node:events'
import { spawn } from 'node:child_process'

const require = createRequire(new URL('../node_modules/.reel-tools/film.cjs', import.meta.url))
const { createCanvas } = require('@napi-rs/canvas')
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path
const tau = Math.PI * 2
const segments = 256
const path = Array.from({ length: segments }, (_, i) => {
  const angle = i / segments * tau
  return { angle, x: Math.cos(angle), y: Math.sin(angle) }
})
const smooth = t => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

function drawOrbit(ctx, seconds) {
  const { width, height } = ctx.canvas
  const settle = Math.max(0, 1 - seconds / 1.22) ** 3
  const exit = smooth((seconds - 1.35) / .81)
  const turn = -1.65 + seconds * 1.32 - settle * .85 + exit * .9
  const radius = width * .253
  const count = 72
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.rotate(turn)
  ctx.scale(radius, radius)
  ctx.globalCompositeOperation = 'lighter'
  const light = ctx.createLinearGradient(-1.25, -.42, 1.25, .42)
  light.addColorStop(0, '#6a49ff')
  light.addColorStop(.22, '#d0baff')
  light.addColorStop(.38, '#7941f7')
  light.addColorStop(.6, '#f13769')
  light.addColorStop(.82, '#ff6c27')
  light.addColorStop(1, '#ffe7ad')
  ctx.strokeStyle = light
  ctx.lineJoin = 'round'
  ctx.lineWidth = .0055
  const phase = seconds * 2.4 + exit * 2
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1) * 2 - 1
    const shine = Math.cos(u * 5 - phase)
    ctx.globalAlpha = .39 + .45 * (shine * .5 + .5) ** 3
    ctx.beginPath()
    for (const { angle, x, y } of path) {
      const wave = 3 * angle + phase + .8 * u
      const r = 1 + .12 * Math.sin(2 * angle - phase) + .36 * u * Math.cos(wave)
      const z = u * .38 * Math.sin(wave) + .22 * Math.sin(2 * angle + phase)
      const depth = 1 / (1.0 - .32 * z)
      ctx.lineTo(r * x * depth, (r * y * .87 - z * .48) * depth)
    }
    ctx.closePath()
    ctx.stroke()
  }
  ctx.restore()
}

const size = 1440, fps = 60
const canvas = createCanvas(size, size)
const ctx = canvas.getContext('2d')
const encoder = spawn(ffmpeg, ['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
  '-s',size+'x'+size,'-r',String(fps),'-i','pipe:0','-c:v','libx264','-crf','15','-preset','fast',
  '-threads','5','-pix_fmt','yuv420p','-movflags','+faststart','public/studio/orbit.mp4'],
  { stdio:['pipe','inherit','inherit'], windowsHide:true })
const done = once(encoder,'exit')
for (let i = 0; i < 126; i++) {
  drawOrbit(ctx, i / fps)
  if (!encoder.stdin.write(canvas.data())) await once(encoder.stdin,'drain')
}
encoder.stdin.end()
if ((await done)[0]) throw Error('Orbit render failed')
