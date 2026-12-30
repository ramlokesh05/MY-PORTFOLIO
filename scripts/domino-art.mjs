// Film typography and the inlays photographed by the virtual camera.
import { createRequire } from 'node:module'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FaMicrosoft, FaGithub, FaCodeBranch, FaCoins, FaUniversity, FaInfinity } from 'react-icons/fa'
import { SiMongodb } from 'react-icons/si'
import { writeFileSync } from 'node:fs'
const work = 'node_modules/.reel-tools/'
const require = createRequire(new URL('../'+work+'render.cjs',import.meta.url))
const {createCanvas, loadImage, GlobalFonts} = require('@napi-rs/canvas')
GlobalFonts.registerFromPath('public/studio/Lay-Bold.woff2','Lay')
const art = createCanvas(2048,2048), c = art.getContext('2d')
const icons = [null, 'rl', FaCodeBranch, FaInfinity, FaCoins, FaUniversity, FaMicrosoft, FaGithub, SiMongodb, 'oracle']
for (const [i,component] of icons.entries()) {
  if (!component) continue
  const x = (i%4)*512, y = Math.floor(i/4)*512
  if (component==='oracle') {
    c.strokeStyle='white'
    c.lineWidth=60
    c.beginPath()
    c.roundRect(x+32,y+125,448,262,131)
    c.stroke()
    continue
  }
  const mark = component==='rl' ? await loadImage('public/studio/rl.svg') :
    await loadImage(Buffer.from(renderToStaticMarkup(createElement(component,{size:512})).replaceAll('currentColor','#ffffff')))
  const h=component==='rl'?296:460
  c.drawImage(mark,x+26,y+256-h/2,460,h)
}
// Tiny signature engraved on the lower half of the last domino.
const fonts = process.env.WINDIR + '/Fonts/'
GlobalFonts.registerFromPath(fonts+'georgia.ttf','Giorgio')
GlobalFonts.registerFromPath(fonts+'georgiai.ttf','GiorgioItalic')
c.fillStyle='white'
c.textAlign='center'
c.font='126px Giorgio'
c.fillText('Ram',1280,1253)
c.font='italic 129px GiorgioItalic'
c.fillText('Lokesh',1280,1390)
writeFileSync(work+'inlays.png',art.toBuffer('image/png'))

// The motion pass uses individual, kerned glyphs. Leave generous side bearings
// for italic overhangs so neighboring letters never get cut off during a reveal.
const type=createCanvas(4096,4096), pen=type.getContext('2d')
pen.fillStyle='white'
const glyphs={}
let x=0, y=0
const phrases={}
function phrase(id,words){
  const line=[]
  for(const [style,str] of words){
    const em=style==='tag'?104:242, tracking=style==='tag'?.255:style==='cap'?.055:-.026
    pen.font=style==='tag'?em+'px Lay':style==='i'?'italic '+em+'px GiorgioItalic':em+'px Giorgio'
    const width=s=>pen.measureText(s).width
    Array.from(str).forEach((ch,k)=>{
      const key=style+'_'+ch
      const advance=width(ch)
      if(!glyphs[key]){
        const w=Math.ceil(advance+em*.66),h=Math.ceil(em*1.46)
        if(x+w>4096){y+=416;x=0}
        if(y+h>4096)throw Error('Glyph atlas full')
        pen.fillText(ch,x+.33*em,y+em)
        glyphs[key]=[x,y,w,h,em]
        x+=w+3
      }
      const next=str[k+1]
      const kern=next?width(ch+next)-width(next)-advance:0
      line.push([...glyphs[key],(advance+kern)/em+tracking,style==='i'?1:0])
    })
  }
  phrases[id]=line
}
function headline(id,roman,slant=''){
  phrase(id,[['r',roman],['i',slant]])
}
phrase('signature',[['cap','RAM LOKESH']])
phrase('first',[['cap','RAM']])
phrase('last',[['cap','LOKESH']])
headline('role','Cloud',' & DevOps')
headline('forkline','','Forkline')
headline('devops','DevOps')
headline('devops2','','Learning Portal')
headline('expenses','Expense')
headline('expenses2','','Tracker')
headline('university','University')
headline('university2','','Management')
headline('contributions','Open source',' contributions')
for(const title of ['Microsoft','GitHub','MongoDB','Oracle'])headline(title,title)
const tags={
  focus:'ENGINEER    /    INDIA',contact:'KARRILOKESH2006@GMAIL.COM',
  fork:'PROJECT   01    /    04',learn:'PROJECT   02    /    04     +     AI',
  money:'PROJECT   03    /    04',records:'PROJECT   04    /    04',
  cert:'CERTIFIED',
}
for(const [id,label] of Object.entries(tags)) phrase(id,[['tag',label]])
writeFileSync(work+'titles.png',type.toBuffer('image/png'))
writeFileSync(work+'layout.json',JSON.stringify(phrases))
