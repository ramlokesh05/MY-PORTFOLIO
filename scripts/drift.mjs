// Orthographic motion design. The tyres share the body's world transform.
// Run with --proof to render a small storyboard, or without it for the UHD master.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const require = createRequire(new URL('../node_modules/.reel-tools/film.cjs',import.meta.url))
const {createCanvas,loadImage,GlobalFonts} = require('@napi-rs/canvas')
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path
const proof = process.argv.includes('--proof')
const scale = proof ? 1 : 3
const stage = createCanvas(1280*scale,720*scale)
const ctx = stage.getContext('2d')
const car = await loadImage('scripts/art/roma.png')
const shadow = await loadImage(await sharp('scripts/art/roma.png').resize(820).ensureAlpha()
  .linear([0,0,0,1],[21,16,22,0]).extend({top:90,left:90,bottom:90,right:90,background:'#00000000'}).blur(24).png().toBuffer())
GlobalFonts.registerFromPath('public/studio/Lay-Bold.woff2','Lay')
let seed=3381
const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t
const field=Float32Array.from({length:256*256},random)
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
  const f=(a,b)=>field[(a&255)+((b&255)<<8)]
  return mix(mix(f(i,j),f(i+1,j),u),mix(f(i,j+1),f(i+1,j+1),u),v)
}
function vapor(id){
  const n=256, tile=createCanvas(n,n), c=tile.getContext('2d'), data=c.createImageData(n,n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=x/n-.5,b=y/n-.5
    const u=a*5+19*id,v=b*5+23
    const curl=noise(u,v)*3
    let f=0
    for(let j=1;j<=64;j*=2)f+=(noise((u+curl)*j,(v-.42*curl)*j)-.5)/j**.76
    const cover=smooth(1.14-2.35*Math.hypot(a,b))
    const color=156+f*124+(id%3)*13
    const p=(x+y*n)*4
    data.data.set([color-7,color-5,color+1,255*cover*clamp(.59+f)],p)
  }
  c.putImageData(data,0,0)
  return tile
}
const tiles=Array.from({length:8},(_,i)=>vapor(i))
const length=358
function body(t){
  const u=(t-.08)/2.62
  const x=-200+1680*u+76*Math.sin(2*Math.PI*u)
  const y=360+95*Math.sin(2*Math.PI*u+.52)
  const heading=Math.atan2(597*Math.cos(u*2*Math.PI+.52),1680+477*Math.cos(u*2*Math.PI))
  const slip=.8*Math.sin((u-.055)*2*Math.PI)*smooth(u*5)*smooth((1-u)*5)
  const angle=heading-slip
  return {x,y,angle,slip}
}
function axle(t,side,offset=0){
  const {x,y,angle}=body(t)
  const a=-length*.297,b=side*(length*.182+offset)
  return [x+a*Math.cos(angle)-b*Math.sin(angle),y+a*Math.sin(angle)+b*Math.cos(angle)]
}
const smoke=[]
for(let j=0;j<260;j++){
  const time=.2+j*.0106
  const side=j%2?1:-1
  const [x,y]=axle(time,side)
  const {angle,slip}=body(time)
  const spin=side*(.5+random()*1.4)
  smoke.push({time,x,y,spin,side,angle,slip,seed:random(),tile:tiles[j%8],strength:random()*.42+.48})
}
function trails(t){
  ctx.save()
  ctx.lineCap='round'
  for (const side of [-1,1])for(const band of [-1,0,1]){
    for(let j=16;j<Math.min(340,Math.floor(t*120));j++){
      const at=j/120
      const alpha=(.075+Math.abs(body(at).slip)*.35)*(1-smooth((t-at-.17)/1.22))
      if(alpha<.004)continue
      ctx.strokeStyle='rgba(38,31,38,'+alpha+')'
      ctx.lineWidth=5.4
      ctx.beginPath()
      ctx.moveTo(...axle(at,side,band*6.4))
      ctx.lineTo(...axle(at+.0095,side,band*6.4))
      ctx.stroke()
    }
  }
  ctx.restore()
}
function clouds(t,near){
  for(const p of smoke){
    const age=t-p.time
    if(age<0||age>1.42||(p.seed>.35)!==near)continue
    const swell=Math.sqrt(age)
    const size=51+swell*(210+p.seed*179)
    const power=(.4+Math.abs(p.slip)*.8)
    ctx.save()
    ctx.globalAlpha=p.strength*power*(1-smooth((age-.09)/1.24))
    ctx.translate(p.x-swell*61*Math.cos(p.angle)+age*53*Math.sin(p.seed*21),
      p.y+p.side*(swell*34+age*95*p.seed)-swell*57*Math.sin(p.angle)+age*36*Math.cos(p.seed*36))
    ctx.rotate(p.seed*7+p.spin*swell)
    ctx.drawImage(p.tile,-size*.5,-size*.5,size,size)
    ctx.restore()
  }
}
function render(t){
  ctx.setTransform(scale,0,0,scale,0,0)
  ctx.fillStyle='#ffffff'
  ctx.fillRect(0,0,1280,720)
  trails(t)
  clouds(t,false)
  // Reveal each glyph after the rear axle passes it, underneath the tyre smoke.
  ctx.save()
  ctx.font='190px Lay'
  const chars=[...'RAM LOKESH']
  const advances=chars.map(s=>ctx.measureText(s).width-1.9)
  const fit=1246/advances.reduce((a,b)=>a+b,0)
  let pos=0
  ctx.translate(17,0)
  ctx.scale(fit,1)
  ctx.fillStyle='#140f19'
  for(const [i,glyph] of chars.entries()){
    const amount=smooth((body(t-.16).x-112-pos*fit)/224)
    ctx.globalAlpha=amount
    ctx.fillText(glyph,pos,427+(1-amount)*22)
    pos+=advances[i]
  }
  ctx.restore()
  clouds(t,true)
  if(t<2.86){
    const {x,y,angle}=body(t)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.globalAlpha=.54
    ctx.drawImage(shadow,-length*.61+3,-length*.36+8,length*1.22,length*.72)
    ctx.globalAlpha=1
    ctx.drawImage(car,-length/2,-length/4,length,length/2)
    ctx.restore()
  }
}
if(proof){
  const sheet=createCanvas(1024,864), c=sheet.getContext('2d')
  ;[.51,1.03,1.47,1.92,2.39,3.67].forEach((t,i)=>{
    render(t)
    c.drawImage(stage,(i%2)*512,Math.floor(i/2)*288,512,288)
  })
  await writeFile('node_modules/.reel-tools/proof.jpg',sheet.toBuffer('image/jpeg',90))
}else{
  const fps=30
  const encoder=spawn(ffmpeg,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','3840x2160','-r',String(fps),'-i','pipe:0','-c:v','libx264','-crf','15','-preset','veryfast','-threads','6','-pix_fmt','yuv420p','-movflags','+faststart','public/studio/drift.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
  const done=once(encoder,'exit')
  for(let i=0;i<126;i++){
    render(i/fps)
    if(!encoder.stdin.write(stage.data()))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  if((await done)[0])throw Error('Drift render failed')
}

