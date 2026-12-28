// Analytic 3D sweeps. A depth buffer resolves the crossings between the
// individual copper filaments and the ribs in the aluminium ribbons.
import sharp from 'sharp'
import fs from 'node:fs'
const {sin,cos,PI,sqrt,abs,exp,pow,hypot}=Math
const tau=PI*2, sat=x=>Math.min(1,Math.max(0,x))
const proof=process.argv.includes('--proof')
const W=proof?768:3840, H=W*9/16
const dir='public/studio/sculptures/'
fs.mkdirSync(dir,{recursive:true})
let seed=123
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
function curve(id,t,b){
 const a=t*tau, u=t*2-1
 switch(id){
   // Forkline. Divergence, project groups, network, stages, checks, pulse, release.
   case 0:return [u*1.65, .23*sin(4*u+.55)+.16*u + b*.64/(1+exp(-13*(u-.13))),.25*cos(4*u)+.45*b*sin(3*u)]
   case 1:return [u*1.55,b*.35+.13*sin(5*u+b),.29*sin(5*u+b)]
   case 2:return [u*1.52,b*.51*exp(-pow((u-.05)*2.9,4))+.18*u,.24*cos(4*u+2*b)]
   case 3:return [b*.52+.43*cos(a),.46*sin(a)+b*.11,.33*sin(a)*b+.1*cos(a)]
   case 4:return [u*1.5,.26*sin(5*u+b*PI)+.22*u,.28*cos(5*u+b*PI)]
   case 5:return [u*1.45,.56*exp(-u*u*8)*sin(12*u)+b*.055, .18*cos(u*8+b)]
   case 6:return [u*1.5,b*.32*cos(2.9*u)+.14*u, b*.32*sin(2.9*u)]
   // Portal. Infinity, neural knot, learning path, terminal, labs, quiz, progress.
   case 7:return [.92*cos(a),.39*sin(2*a),.32*sin(a)]
   case 8:return [.29*(sin(a)+2*sin(2*a)),.25*(cos(a)-2*cos(2*a)),.28*sin(3*a)]
   case 9:return [.8*cos(2*a),.95*u*.57,.46*sin(2*a)]
   case 10:return b===1?[u*.42+.43,-.32,.09]:[-.22-1.04*sqrt(.007+u*u)*.57,u*.47,u*.2]
   case 11:return [.54*cos(a)+b*.28,.41*sin(a)+b*.21,.43*cos(a+b*1.9)]
   case 12:{
     if(b===1)return [.014*cos(a),-.45+.014*sin(a),0]
     if(t<.74){
      const alpha=PI-4.43*t/.74
      return [.32*cos(alpha),.175+.32*sin(alpha),.09*sin(2*alpha)]
     }
     return [.09*(1-(t-.74)/.26)**3,-.133-.135*(t-.74)/.26,-.049]
   }
   default:return [.66*cos(a*.86+.49),.53*sin(a*.86+.49),.18*cos(a*1.72)]
 }
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const norm=a=>{const length=hypot(...a);return a.map(x=>x/length)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const raw={width:W,height:H,channels:3}
const buf=Buffer.alloc(W*H*3),depth=new Float32Array(W*H)
const light1=norm([.21,.78,.62]),light2=norm([-.74,.21,.53]),light3=norm([.81,-.35,.4])
const gauss=x=>exp(-x*x)
async function sweep(id){
 const cold=id>=7
 const groups=[[-1,0,1],[-1,0,1],[-1,0,1],[-1,0,1],[-1,0],[-1,0,1],[-1,1],[0],[0],[0],[-1,1],[-1,0,1],[0,1],[0]][id]
 const base=[.118,.14,.103,.093,.135,.039,.152,.175,.108,.142,.089,.1,.081,.133][id]
 const angle=[.18,-.37,-.17,.2,-.37,.08,.16,.23,-.12,.16,0,.07,0,.12][id]
 const sn=sin(angle),cs=cos(angle)
 depth.fill(-100)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const a=x/W-.5,b=y/H-.5,i=(y*W+x)*3
  const fill=exp(-5*(a*a+b*b))*.24+.74*gauss((b-.3*a+.17)*3.1)*gauss((a-.37)*1.9)
  const grain=rand()*3
  buf[i]=grain+(cold?5+23*fill:11+62*fill)
  buf[i+1]=grain+(cold?10+69*fill:6+19*fill)
  buf[i+2]=grain+(cold?22+110*fill:4+8*fill)
 }
 const shaded=cold?[.23,.53,1]:[1,.39,.115]
 for(const b of groups){
  const length=Math.ceil(W*(groups.length===1?3:2))
  const slices=Math.ceil(H*base*4.6)
  for(let l=0;l<=length;l++){
   const t=l/length,center=curve(id,t,b),next=curve(id,t+.0001,b)
   const T=norm(next.map((x,i)=>x-center[i]))
   const U=norm(cross(T,[0,0,1])),V=cross(T,U)
   const twist=t*tau*(cold?2:.64)+b
   const cap=(id===10||id===13||id===12&&b===0)?sqrt(1-pow(1-sat(Math.min(t,1-t)*28),2)):1
   const size=base*cap*(cold?1:.88+.13*cos(5*t+b))
   for(let j=0;j<=slices;j++){
    const v=j/slices, theta=v*tau+twist,st=sin(theta),ct=cos(theta)
    const ribs=(cold?138:88)
    const stripe=cos(v*tau*ribs)
    const facet=theta+.32*sin(v*tau*ribs)
    const ca=cos(facet),sa=sin(facet)
    const nx=U[0]*ca+V[0]*sa,ny=U[1]*ca+V[1]*sa,nz=U[2]*ca+V[2]*sa
    if(nz<-.43)continue
    const radius=size*(1+.007*stripe)
    const X=center[0]+radius*(U[0]*ct+V[0]*st),Y=center[1]+radius*(U[1]*ct+V[1]*st),Z=center[2]+radius*(U[2]*ct+V[2]*st)
    const lens=W*(id===7?.381:.419)/(1-Z*.21)
    const x=(W*(id===0?.49:.515)+lens*(X*cs-Y*sn))|0,y=(H*.51-lens*(Y*cs+X*sn))|0
    if(x<1||x>=W-2||y<1||y>=H-2)continue
    const index=y*W+x
    if(depth[index]>Z+.014)continue
    const normal=[nx,ny,nz]
    const h=dot(light1,normal),g=dot(light2,normal),e=dot(light3,normal)
    const metal=.08+.22*stripe+.13*sin(750*v+b)
    const shine=(.075+.72*sat(h)**3+.44*sat(g)**5+.27*sat(e)**4)*(.69+metal)
    const spec=gauss((h-.91)*21)*.9+gauss((g-.82)*28)*.51+gauss((e-.96)*33)*.9
    const filament=pow(sat(cos(17*v*tau+b*8)),24)*sat(.4+sin(26*t+v*31+b*2))
    const hot=pow(sat(cos(5*v*tau+b)),86)*(.44+.43*sin(14*t+b))
    const edge=pow(1-sat(nz),4)*.62
    const intensity=(.78+.28*sin(5*t+b)+.17*cos(13*t)+.28*Z)
    const br=(.04+shine+spec+filament*.8+hot+edge)*intensity
    const spill=(.25*spec+.12*edge+filament*.32+hot*.7+br**3*.23)*intensity
    const tint=id===6?(b>0?[.08,.5,1]:[.04,.9,.55]):shaded
    const r=255*(br*tint[0]+spill),g1=255*(br*tint[1]+spill),bl=255*(br*tint[2]+spill)
    for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++){
     const pos=index+dx+dy*W
     if(depth[pos]>=Z)continue
     depth[pos]=Z
     buf[pos*3]=Math.min(255,r);buf[pos*3+1]=Math.min(255,g1);buf[pos*3+2]=Math.min(255,bl)
    }
   }
  }
 }
 const bloom=await sharp(buf,{raw}).resize(W/4).linear(1.3,-123).blur(W*.0032).raw().toBuffer()
 const out=await sharp(bloom,{raw:{width:W/4,height:H/4,channels:3}}).resize(W,H).raw().toBuffer()
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const n=(y*W+x)*3
  const fade=1-.52*((x/W-.5)**2+(y/H-.5)**2), noise=(rand()+rand()-.98)*9
  for(let ch=0;ch<3;ch++)buf[n+ch]=Math.max(0,Math.min(255,fade*(buf[n+ch]+.56*out[n+ch])+noise))
 }
 const name=(cold?'devops':'forkline')+(id%7?'-'+id%7:'')
 if(proof)return sharp(buf,{raw}).resize(320).png().toBuffer()
 await sharp(buf,{raw}).webp({quality:93}).toFile(dir+name+'.webp')
 console.log(name)
}
const tiles=[]
for(let i=0;i<14;i++){
 const input=await sweep(i)
 if(proof)tiles.push({input,left:i%3*321,top:Math.floor(i/3)*181})
}
if(proof)await sharp({create:{width:963,height:905,channels:3,background:'#000'}})
 .composite(tiles).jpeg({quality:93}).toFile('node_modules/.reel-tools/series.jpg')

