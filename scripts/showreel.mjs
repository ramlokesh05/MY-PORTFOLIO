// Continuum. Coordinates are in a 1280 x 720 camera gate. Rasterize at UHD.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {FaGithub,FaCodeBranch,FaUniversity,FaMicrosoft,FaCoins,FaCloud} from 'react-icons/fa'
import {SiMongodb} from 'react-icons/si'
const require=createRequire(new URL('../node_modules/.reel-tools/render.cjs',import.meta.url))
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const ffmpeg=require('@ffmpeg-installer/ffmpeg').path
const root='public/studio/', proof=process.argv.includes('--proof'), k=proof?1:3
const stage=createCanvas(1280*k,720*k),c=stage.getContext('2d')
GlobalFonts.registerFromPath(root+'Lay-Bold.woff2','Lay')
const {sin,cos,PI,exp,pow,sqrt}=Math, tau=2*PI
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),lerp=(a,b,f)=>a+(b-a)*f
let seed=2027
const rng=()=>((seed=seed*16807%2147483647)-1)/2147483646
const icon=component=>loadImage(Buffer.from(renderToStaticMarkup(createElement(component,{size:640})).replaceAll('currentColor','#ffffff')))
const [github,branch,college,microsoft,coins,cloud,leaf]=await Promise.all([FaGithub,FaCodeBranch,FaUniversity,FaMicrosoft,FaCoins,FaCloud,SiMongodb].map(icon))
const rl=await loadImage(root+'rl.svg')
const field=createCanvas(1280,720),brush=field.getContext('2d')
const N=48000
const particle=Array.from({length:N},(_,i)=>({angle:rng()*tau,r:rng(),s:rng(),id:i,z:rng()-.5,spin:rng(),twist:rng()*tau}))
const colors={
  pearl:[190,208,255],amber:[255,149,67],blue:[81,162,255],mint:[56,255,168],
  sun:[255,194,104],red:[255,77,43],silver:[219,228,242],purple:[183,138,255]
}
// Project each logo into a volume with a curved front and distinct rim.
function solid(draw,shade){
  brush.clearRect(0,0,1280,720)
  brush.fillStyle='#fff'
  draw(brush)
  const pixels=brush.getImageData(0,0,1280,720).data
  const xy=[]
  for(let p=0;p<pixels.length;p+=4)if(pixels[p+3]>140)xy.push(p/4)
  if(!xy.length)throw Error('Empty mask')
  const points=particle.map(p=>{
    const pixel=xy[Math.floor(rng()*xy.length)],x=pixel%1280-640,y=Math.floor(pixel/1280)-360
    const edge=!pixels[(pixel+4)*4+3]||!pixels[(pixel-4)*4+3]||!pixels[(pixel+5120)*4+3]||!pixels[(pixel-5120)*4+3]
    const z=(edge?125:48)*p.z+18*cos(x*.018)*cos(y*.014)
    return [x,y,z,typeof shade==='function'?shade(x,y):colors[shade],edge?1.7:.75]
  })
  return points
}
const stamp=(name,size,tone)=>solid(b=>b.drawImage(name,640-size/2,360-size/2,size,size),tone)
const shapes={
 rl:solid(b=>b.drawImage(rl,407,215,466,290),'sun'),
 cloud:stamp(cloud,392,'pearl'),branch:stamp(branch,308,'amber'),coins:stamp(coins,290,'mint'),
 school:stamp(college,334,'sun'),github:stamp(github,302,'silver'),
 microsoft:stamp(microsoft,279,(x,y)=>x<0?(y<0?[255,85,42]:[58,166,255]):(y<0?[141,232,32]:[255,192,10])),
 mongo:stamp(leaf,338,'mint'),
 oracle:solid(b=>{b.lineWidth=57;b.strokeStyle='#fff';b.beginPath();b.roundRect(416,232,448,256,128);b.stroke()},'red'),
 plus:solid(b=>{b.textAlign='center';b.font='340px Lay';b.fillText('150+',640,489)},'mint'),
 name:solid(b=>{b.textAlign='center';b.font='151px Lay';b.fillText('RAM LOKESH',640,416,1080)},'pearl')
}
// Dominant attacks measured on the two crossfaded piano passages, in seconds.
const notes=[1.04,1.92,3.71,5.51,7.35,8.39,10.03,10.49,10.90,11.30,11.68,12.11,12.83,13.97,14.34,14.71,15.08,15.44,15.82,16.2,16.56,16.89,18.19,18.9,19.3,20.35,20.76,21.43,21.83,22.25,22.6,24.23,24.95,25.33,26.58,26.94,27.49,28.14,28.56,29,29.45,29.89]
const beats=[
 [0,'tunnel','','amber'],[1.92,'rl','','sun'],[3.71,'wave','RAM LOKESH','amber'],
 [5.51,'cloud','CLOUD ENGINEERING','pearl'],[7.35,'torus','DEVOPS','blue'],
 [8.39,'branch','FORKLINE','amber'],[10.03,'loop','DEVOPS LEARNING PORTAL','blue'],
 [11.68,'coins','EXPENSE TRACKER','mint'],[12.83,'school','UNIVERSITY MANAGEMENT','sun'],
 [14.34,'github','GITHUB','silver'],[15.82,'plus','OPEN SOURCE CONTRIBUTIONS','mint'],
 [18.19,'microsoft','Microsoft','sun'],[20.35,'github','GitHub','silver'],
 [21.83,'mongo','MongoDB','mint'],[24.23,'oracle','Oracle','red'],
 [26.58,'helix','CLOUD  /  DEVOPS','amber'],[28.14,'tunnel','','purple'],
 [29.89,'name','KARRILOKESH2006@GMAIL.COM','pearl'],[38,'name','','pearl']
]
const sky=Array.from({length:1450},()=>[rng()*tau,rng(),rng()])
function transform(p,shape,t,u,col){
 const a=p.angle,r=p.r,s=p.s
 if(shapes[shape]){
  const [x,y,z,tone,w]=shapes[shape][p.id]
  const rot=(shape==='name'?.028:.32)*sin(u*1.53-.73)
  const scale=shape==='name'?.94+.018*u:1.025-.063*sin(u*1.89-.85)
  const shimmer=.68+.44*sin(x*.018+y*.009-t*4+p.twist*.38)+.22*sin(p.twist+t*5)
  return [scale*x*cos(rot)+z*sin(rot),y*scale+sin(t*2+a)*1.1-30,z*cos(rot)*.38-x*sin(rot),tone,w*(.55+shimmer*.7)]
 }
 const angle=a+t*.56,d=2*PI*r,offset=s*2-1
 if(shape==='wave'){
  const x=1520*(r-.5)
  return [x,sin(x*.006+t*2+offset*.8)*110+64*offset-22,170*cos(a+x*.006+t)+100*offset,col,.3+.58*s]
 }
 if(shape==='tunnel'){
  const z=1-((p.spin-t*.46)%1+1)%1, rad=125+36*sin(4*a+t*2)+48*s
  return [rad*cos(angle+.7*z),rad*sin(angle+.7*z),z*1510-490,col,.3+s]
 }
 if(shape==='loop'){
  const tube=22+12*sin(6*a+t*3)+p.z*12
  return [(278+tube*cos(d))*cos(angle),149*sin(angle*2)+tube*sin(d)-35,128*sin(angle)+tube*cos(d),col,.5+.75*s]
 }
 const b=shape==='helix'?3:1,m=a*b+t*.85
 const radius=208+73*cos(d+3*a+t)+offset*9
 return [radius*cos(m),radius*sin(m)*.61+72*sin(d+3*a+t)-25,155*sin(m)+68*cos(d+3*a+t),col,.5+.4*s]
}
function rect(color,x=0,y=0,w=1280,h=720){
 c.fillStyle=color;c.fillRect(x,y,w,h)
}
function glow(x,y,r,color,opacity,sy=1){
 c.save();c.translate(x,y);c.scale(1,sy)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'rgba('+color+','+opacity+')');g.addColorStop(1,'rgba('+color+',0)')
 rect(g,-r,-r,r*2,r*2);c.restore()
}
function caption(label,y,size,tracking,f){
 if(!label||f<=0)return
 c.save();c.font=size+'px Lay';c.fillStyle='#fff8ee'
 const letters=[...label],adv=letters.map(l=>c.measureText(l).width+tracking)
 let x=640-(adv.reduce((a,b)=>a+b)-tracking)*.5
 for(const [i,l] of letters.entries()){
   const q=smooth(f*1.4-.36*i/letters.length)
   c.globalAlpha=q;c.fillText(l,x, y+22*(1-q));x+=adv[i]
 }
 c.restore()
}
const width=stage.width,height=stage.height
const bitmap=c.createImageData(width,height),rgba=bitmap.data
const previous=new Float32Array(N*2)
const fog=createCanvas(164,92),haze=fog.getContext('2d')
let last=-10
function render(t){
 let j=0
 while(beats[j+1][0]<=t)j++
 const [start,from,title,tone]=beats[j],[end,to,,nextTone]=beats[j+1]
 const u=t-start,duration=end-start
 const transition=Math.min(1.04,duration*.49)
 const shift=sat(1-(end-t)/transition)
 const mix=smooth(shift), burst=sin(PI*mix)
 const pulse=notes.reduce((v,a)=>t<a?v:Math.max(v,exp(-9*(t-a))),0)
 const hue=colors[tone].map((v,i)=>Math.round(lerp(v,colors[nextTone][i],mix)))
 const roll=.046*sin(t*2.45)+burst*(j%2?.42:-.42)
 const sn=sin(roll),cs=cos(roll)
 const focus=1+.036*pulse+.5*burst**4
 const trace=t-last<.05
 rgba.fill(0)
 for(const p of particle){
   let [x,y,z,rgb,w]=transform(p,from,t,u,colors[tone])
   let red=rgb[0],green=rgb[1],blue=rgb[2]
   if(shift>0){
    const [X,Y,Z,cc,W]=transform(p,to,t,t-end,colors[nextTone])
    const f=smooth(shift*1.36-.36*p.r),lift=sin(PI*f)
    const a=p.angle+t*2.2,rad=(72+265*p.spin)*lift
    x=lerp(x,X,f)+rad*cos(a)
    y=lerp(y,Y,f)+.7*rad*sin(a)
    z=lerp(z,Z,f)+lift*(1150*p.z+(j===0||j===4||j===15||j===16?560:0))
    red=lerp(red,cc[0],f);green=lerp(green,cc[1],f);blue=lerp(blue,cc[2],f);w=lerp(w,W,f)
   }
   const zoom=focus*950/Math.max(40,950-z)
   const sx=(640+(x*cs-y*sn)*zoom)*k,sy=(360+(x*sn+y*cs)*zoom)*k
   const idx=p.id*2
   const dx=trace?(previous[idx]-sx)*.46:0,dy=trace?(previous[idx+1]-sy)*.46:0
   previous[idx]=sx;previous[idx+1]=sy
   if(sx<24||sy<24||sx>width-24||sy>height-24)continue
   const samples=Math.min(11,1+Math.floor((Math.abs(dx)+Math.abs(dy))*.24))
   const brightness=(.38+.93*p.s**3)*w*(1+.36*pulse)*Math.min(1,zoom)/sqrt(samples)
   const size=Math.min(4,Math.floor(k*(.42+.68*p.s**4)*sqrt(zoom)))
   for(let m=0;m<samples;m++){
    const xx=Math.round(sx+dx*m/samples),yy=Math.round(sy+dy*m/samples)
    if(xx<6||xx>width-6||yy<6||yy>height-6)break
    for(let v=-size;v<=size;v++)for(let a=-size;a<=size;a++){
      const light=brightness*(1-(v*v+a*a)/((size+.68)**2))
      if(light<=0)continue
      const n=((yy+v)*width+xx+a)*4
      rgba[n]+=light*red;rgba[n+1]+=light*green;rgba[n+2]+=light*blue;rgba[n+3]=255
    }
   }
 }
 last=t
 c.setTransform(1,0,0,1,0,0);c.putImageData(bitmap,0,0)
 c.scale(k,k)
 c.globalCompositeOperation='destination-over'
 rect('#04050b')
 c.globalCompositeOperation='lighter'
 haze.drawImage(stage,0,0,164,92)
 c.globalAlpha=.35;c.drawImage(fog,0,0,1280,720);c.globalAlpha=1
 glow(640,322,490,hue,.09+.07*burst,.74)
 for(const [a,r,b] of sky){
  const radius=90+((r+t*.032)%1)**2*830
  const x=640+radius*cos(a+t*.083),y=360+.68*radius*sin(a+t*.083)
  c.globalAlpha=.45*b*b*(.7+.3*sin(a*10+t*3))
  rect('#fffbf2',x,y,1.3*b+.2,1.3*b+.2)
 }
 c.globalAlpha=1
 const flareX=640+300*cos(t*1.58),flareY=302+144*sin(t*1.58)
 const amount=.24+.61*pulse
 glow(flareX,flareY,57,hue,amount);glow(flareX,flareY,245,hue,amount,.006)
 glow(flareX,flareY,6,[255,250,220],1)
 c.globalCompositeOperation='source-over'
 const f=Math.min(sat(u*5+.12),1-smooth(shift*2.4))
 const cert=j>=11&&j<=14
 if(cert)caption('CERTIFIED',117,16,7,Math.min(1,(t-18)*3,(26.58-t)*3))
 if(j===2)caption(title,572,47,9,f)
 else if(j===17){
  c.save();c.translate(640,330);c.scale(.94+.018*u,.94+.018*u)
  c.globalAlpha=smooth((u-1.2)/1.9);c.fillStyle='#faf7f0';c.textAlign='center';c.font='151px Lay'
  c.fillText('RAM LOKESH',0,56,1080);c.restore()
  caption(title,493,19,4,smooth((u-.78)*1.4))
 }
 else caption(title,583,cert?56:30,cert?-.65:5,f)
 const bars=45+315*(1-smooth(t/.83))
 rect('#020307',0,0,1280,bars);rect('#020307',0,720-bars,1280,bars)
 c.globalAlpha=smooth((t-34.6)/2.26);rect('#020307');c.globalAlpha=1
}
if(proof){
 const sheet=createCanvas(1200,675),d=sheet.getContext('2d')
 ;[1.3,2.55,4.4,5.92,7.53,8.96,10.47,12.02,13.26,16.57,18.81,20.78,22.51,24.72,27.12,32].forEach((t,i)=>{render(t);d.drawImage(stage,i%4*300,Math.floor(i/4)*169,300,169)})
 writeFileSync('node_modules/.reel-tools/continuum.jpg',sheet.toBuffer('image/jpeg',94))
}else{
 const input=process.argv[2]
 if(!input)throw Error('Provide the supplied piano recording as the first argument')
 const audio='[1:a]asplit=2[a][b];[a]atrim=start=60.25:end=78.47,asetpts=PTS-STARTPTS[a1];[b]atrim=start=84.5:end=103.4,asetpts=PTS-STARTPTS[b1];[a1][b1]acrossfade=d=0.12:c1=tri:c2=tri,highpass=f=30,equalizer=f=180:t=q:w=1.2:g=1.2,equalizer=f=2800:t=q:w=1.2:g=-1,afade=t=in:d=0.12,afade=t=out:st=34:d=3,alimiter=limit=0.94:level=false,asplit=2[mix][web]'
 const opts=['-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','18','-threads','5','-c:a','aac','-b:a','256k','-movflags','+faststart','-t','37']
 const enc=spawn(ffmpeg,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','3840x2160','-r','30','-i','pipe:0','-i',input,'-filter_complex',audio,'-map','0:v','-map','[mix]',...opts,'Ram-Lokesh-Showreel-4K.mp4','-map','0:v','-map','[web]','-vf','scale=1920:1080:flags=bilinear',...opts,'-maxrate','11M','-bufsize','18M',root+'showreel.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
 const done=once(enc,'exit')
 for(let f=0;f<1110;f++){
  render(f/30)
  if (f===75) writeFileSync(root+'continuum.jpg',stage.toBuffer('image/jpeg',90))
  if(!enc.stdin.write(stage.data()))await once(enc.stdin,'drain')
  if(f%150===0)console.log('Rendered',f/30,'seconds')
 }
 enc.stdin.end()
 if((await done)[0])throw Error('Encoding failed')
}
