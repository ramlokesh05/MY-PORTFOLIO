// To render again, install @napi-rs/canvas and @ffmpeg-installer/ffmpeg
// with npm install --prefix node_modules/.reel-tools and run node scripts/showreel.mjs
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'
import { profileData, projectsData } from '../src/data/portfolioData.js'

const require = createRequire(new URL('../node_modules/.reel-tools/render.cjs', import.meta.url))
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path
const root = 'public/studio/'
const fps = 24, duration = 28, rate = 48000
const stage = createCanvas(3840,2160)
const ctx = stage.getContext('2d')
const audioFile = 'node_modules/.reel-tools/score.pcm'
GlobalFonts.registerFromPath(root + 'Lay-Bold.woff2', 'Lay')
const car = await loadImage(root + 'velocity.svg')
const projects=[]
for(const project of projectsData){
  const panels=[]
  for(let i=1;i<=6;i++){
    const src='public/'+project.image.replace('.webp','-'+i+'.webp')
    const {default:sharp}=await import('sharp')
    panels.push(await loadImage(await sharp(src).resize(1930,1086).jpeg({quality:94}).toBuffer()))
  }
  projects.push({...project,panels,cover:await loadImage('public/'+project.image)})
}
const clamp = x => Math.min(1, Math.max(0,x))
const ease = x => 1 - (1-clamp(x))**4
const wave = t => Math.sin(2*Math.PI*t)

// Original 120 BPM score. The cut every four beats lands on a chord change.
function score() {
  const pcm = Buffer.alloc(duration * rate * 4)
  let seed = 241, previous = 0
  const notes = [0,7,12,15,19,15,12,7,0,7,12,19,22,19,15,12]
  for(let i=0;i<duration*rate;i++) {
    const t=i/rate, beat=t%.5, bar=Math.floor(t/2)
    const base=49 * 2**([0,3,-5,-2][bar%4]/12)
    const tick=t%.25, n=Math.floor(t*4)
    seed=(seed*16807)%2147483647
    const noise=seed/1073741824-1
    const hat=(noise-previous)*.042*Math.exp(-tick*49)
    previous=noise
    const kick=.41*wave(49*beat+2.3*(1-Math.exp(-beat*38)))*Math.exp(-beat*13)
    const snare=t%1>=.5 ? .108*noise*Math.exp(-beat*18) : 0
    const bass=.2*(wave(base*beat)+.28*wave(2*base*beat))*Math.exp(-beat*3)*clamp(beat*50)
    const chord=[2,3,4,6].reduce((a,h)=>a+wave(base*h*(t%2)),0)*.032*wave((t%2)*.25)
    const tone=base*4 * 2**(notes[n%16]/12)
    const lead=(.083*wave(tone*tick)+.016*wave(tone*tick*2))*Math.exp(-tick*14)*clamp(tick*350)
    const mix=chord+bass+lead+(bar<13?kick+hat+snare:0)
    const phase=(t+.38)%2-.38
    const sweep=noise*.128*Math.exp(-Math.abs(phase)*8)
    const hit=phase>0?.25*wave(39*phase+2*(1-Math.exp(-18*phase)))*Math.exp(-phase*8):0
    const tickFx=bar%3!==1 && t>2 && tick<.04?.07*wave((1150+150*(n%3))*tick)*Math.exp(-tick*150):0
    for(let ch=0;ch<2;ch++){
      const pan=clamp(.5+phase*(ch?1:-1)*1.65)
      const layer=.027*wave(base*(4+ch*.015)*(t%2))*wave((t%2)*.25)
      const out=mix+layer+hit+tickFx+sweep*pan
      pcm.writeInt16LE(Math.round(30500*Math.tanh(out*1.3)*clamp((duration-t)*1.9)),i*4+2*ch)
    }
  }
  return pcm
}
await writeFile(audioFile,score())


// All measurements use a 1280 × 720 artboard. The actual drawing buffer is UHD.
const white='#fff9f0', black='#080710', flame='#ff642a'
function rect(color,x=0,y=0,w=1280,h=720){
  ctx.fillStyle=color
  ctx.fillRect(x,y,w,h)
}
function text(label,x,y,size,max,color=white,align='left'){
  ctx.textAlign=align
  ctx.fillStyle=color
  ctx.font=size+'px Lay'
  ctx.fillText(label,x,y,max)
}
function line(points,color,width=1){
  ctx.beginPath()
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.stroke()
}
function circle(x,y,r,color,weight=0,from=0,to=Math.PI*2){
  ctx.beginPath()
  ctx.arc(x,y,r,from,to)
  if(weight){ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()}
  else {ctx.fillStyle=color;ctx.fill()}
}
function clip(x,y,w,h,draw){
  ctx.save()
  ctx.beginPath()
  ctx.rect(x,y,w,h)
  ctx.clip()
  draw()
  ctx.restore()
}
function word(label,x,y,size,w,age,color=white){
  const k=ease(age*2)
  clip(x-8,y-size,w+15,size*1.19,()=>{
    ctx.save()
    ctx.translate(x,y+(1-k)*size*1.14)
    ctx.transform(1,0,(1-k)*-.27,1,0,0)
    text(label,0,0,size,w,color)
    ctx.restore()
  })
}
function image(photo,x,y,w,h,z=1){
  const s=Math.max(w/photo.width,h/photo.height)*z
  const a=w/s,b=h/s
  ctx.drawImage(photo,(photo.width-a)/2,(photo.height-b)/2,a,b,x,y,w,h)
}
function streaks(t,color){
  for(let i=0;i<48;i++){
    const x=(i*169+t*(870+i*26))%1680-370
    rect(color,x,(i*119)%720,35+i*4,i%4===0?2:.6)
  }
}
function tunnel(t,color){
  ctx.save()
  ctx.translate(640,360)
  ctx.rotate(.17*t)
  for(let j=0;j<13;j++){
    const u=((j/13+t*.26)%1)
    const r=38+900*u*u
    ctx.globalAlpha=Math.pow(u,.68)
    circle(0,0,r,color,1.6,t*.7+j,t*.7+j+5.42)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,delta=(i%4===0?18:6)*u
      line([[r*Math.cos(a),r*Math.sin(a)],[(r+delta)*Math.cos(a),(r+delta)*Math.sin(a)]],white,1.25)
    }
  }
  ctx.restore()
}
// Different projected wire sculptures for releases, container labs, spending and records.
function sculpture(index,t,color){
  ctx.save()
  ctx.translate(315,360)
  const a=t*.83,b=.48+.33*Math.sin(t)
  function project(x,y,z){
    const u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a)
    const d=820/(960+v*Math.cos(b)-y*Math.sin(b))
    return [u*d,(y*Math.cos(b)+v*Math.sin(b))*d]
  }
  function point(u,v){
    const angle=u*Math.PI*2,q=v*Math.PI*2
    if (index===0) {
      const r=156+60*Math.cos(q+angle*2)
      return project(r*Math.cos(angle),60*Math.sin(q+angle*2)+50*Math.sin(2*angle),r*Math.sin(angle))
    }
    if(index===1){
      const k=angle*.25+t*.5
      const x=165*Math.sign(Math.cos(angle))*Math.sqrt(Math.abs(Math.cos(angle)))
      const z=165*Math.sign(Math.sin(angle))*Math.sqrt(Math.abs(Math.sin(angle)))
      return project(x*Math.cos(v*k)-z*Math.sin(v*k),v*330-165,z*Math.cos(v*k)+x*Math.sin(v*k))
    }
    if(index===2){
      const r=156+27*Math.sin(3*angle+t)+15*Math.cos(4*q+t)
      return project(r*Math.cos(angle),v*330-165+35*Math.cos(3*angle-t),r*Math.sin(angle))
    }
    const r=206*Math.sin(v*Math.PI)
    return project(r*Math.cos(angle),206*Math.cos(v*Math.PI),r*Math.sin(angle))
  }
  for(let i=0;i<=28;i++){
    const v=i/28
    line(Array.from({length:73},(_,n)=>point(n/72,v)),i%7===0?white:color+'aa',i%7===0?1.8:.85)
    if(i%2===0)line(Array.from({length:41},(_,n)=>point(v,n/40)),color+'66',.9)
    const p=point((.11*t+v)%1,v)
    circle(...p,2.4,white)
  }
  ctx.restore()
}
function chapter(p,t,n){
  const c=p.color
  if(t<2){
    image(p.cover,0,0,1280,720,1.1-.04*t)
    const grad=ctx.createLinearGradient(0,0,850,480)
    grad.addColorStop(0,'#07050ccb');grad.addColorStop(1,'#08071022')
    rect(grad)
    rect('#06070d88',0,520,1280,200)
    word('0'+(n+1)+'   /   SELECTED WORK',44,78,24,650,t,c)
    word(p.heading.toUpperCase(),35,282,184,1195,t-.08)
    word(p.title,42,607,61,1170,t-.24)
    word(p.subtitle,44,660,28,1100,t-.29,c)
    for(let i=0;i<19;i++)rect(c,1120+i*6,40,1+(i%3),22+8*wave(i*.27+t))
  } else {
    const age=t-2
    const row=age>=2?1:0
    const sub=age%2
    rect(black)
    for(let x=0;x<630;x+=28)for(let y=0;y<720;y+=28)rect('#fff3',x,y,1.8,1.8)
    sculpture(n,t,c)
    text(p.heading.toUpperCase(),36,66,37,520,c)
    text('0'+(n+1)+'   /   04',36,678,25,340)
    rect(c,624,0,2,720)
    for(let j=0;j<3;j++){
      const id=j+3*row
      const y=10+j*236
      const k=ease((sub-.105*j)*2.7)
      clip(635,y,635*k,228,()=>{
        rect('#12111b',635,y,635,228)
        image(p.panels[id],865,y,405,228)
        text('/0'+(id+1),652,y+45,22,80,c)
        word(p.features[id][0].toUpperCase(),652,y+185,40,194,sub-j*.105)
      })
    }
    rect(c,0,715,624*age/4,5)
  }
}
function render(t){
  ctx.setTransform(3,0,0,3,0,0)
  rect(black)
  if(t<2 || t>=26){
    const end=t>=26,age=end?t-26:t
    tunnel(age,end?'#ad71ff':flame)
    rect('#05050b66')
    if(age<.46 && !end){
      const w=85+age*560
      ctx.drawImage(car,640-w/2,360-w*.12,w,w*.24)
    } else {
      const k=end?age:age-.4
      word(profileData.name.toUpperCase(),37,431,198,1204,k)
      word(end?profileData.email:profileData.role.toUpperCase(),45,498,40,1040,k-.12,flame)
      ctx.drawImage(car,1060,465,173,42)
      text(end?'GET IN TOUCH':'PORTFOLIO   /   2026',45,69,24,420)
      text('RAM LOKESH     /     INDIA',1230,668,23,600,white,'right')
    }
  }else{
    const n=Math.floor((t-2)/6)
    chapter(projects[n],(t-2)%6,n)
  }
  // Luma slices and chromatic wipes, timed to two-bar accents.
  const phase=((t+.21)%2)/.42
  if(t>1.75 && t<26.24 && phase<1){
    ctx.save()
    ctx.globalAlpha=Math.sin(phase*Math.PI)*.55
    streaks(t,'#b797ff')
    ctx.restore()
    ctx.save()
    ctx.transform(1,0,-.28,1,0,0)
    const x=phase*3200-1580
    rect(black,x,0,1470,720)
    rect('#b396ff',x-30,0,24,720)
    rect(flame,x+1435,0,100,720)
    rect(white,x+1546,0,12,720)
    ctx.restore()
  }
  rect('#000000'+Math.round(255*clamp((t-27.68)*3.3)).toString(16).padStart(2,'0'))
}

const h264=['-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','18','-threads','6','-c:a','aac','-b:a','192k','-movflags','+faststart']
const encoder=spawn(ffmpeg,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','3840x2160','-r',String(fps),'-i','pipe:0','-f','s16le','-ar',String(rate),'-ac','2','-i',audioFile,...h264,'Ram-Lokesh-Showreel-4K.mp4','-vf','scale=1920:1080',...h264,root+'showreel.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
const finished=once(encoder,'exit')
for(let f=0;f<duration*fps;f++){
  render(f/fps)
  if(!encoder.stdin.write(stage.data()))await once(encoder.stdin,'drain')
  if(f%120===0)console.log('Rendered',f,'/',duration*fps)
}
encoder.stdin.end()
if((await finished)[0]) throw Error('Video encoding failed')
