import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {copyFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
const work='node_modules/.reel-tools/'
const require=createRequire(new URL('../'+work+'render.cjs',import.meta.url))
const ffmpeg=require('@ffmpeg-installer/ffmpeg').path
const run=(app,args)=>execFileSync(app,args,{stdio:'inherit',windowsHide:true})
const proof=process.argv.includes('--proof')
const movie=work+'domino-4k.mp4'
if(!process.argv.includes('--encode-only')){
  run(process.execPath,['scripts/domino-art.mjs'])
  if(!proof) {
    // The first cue now starts three seconds earlier. Keep the original
    // performance, splice point and tempo throughout the rest of the edit.
    const recording=process.env.PIANO_RECORDING || join(homedir(),'Downloads','Piano_Man_Tom_-_Succession_Main_Title_Theme_(mp3.pm).m4a')
    const mix='[0:a]asplit=2[a][b];[a]atrim=start=57.25:end=78.47,asetpts=PTS-STARTPTS[head];'+
      '[b]atrim=start=84.5:end=103.4,asetpts=PTS-STARTPTS[tail];[head][tail]acrossfade=d=0.12:c1=tri:c2=tri,'+
      'highpass=f=30,equalizer=f=180:t=q:w=1.2:g=1.2,equalizer=f=2800:t=q:w=1.2:g=-1,'+
      'afade=t=in:d=0.12,afade=t=out:st=37:d=3,alimiter=limit=0.94:level=false[out]'
    run(ffmpeg,['-loglevel','error','-y','-i',recording,'-filter_complex',mix,'-map','[out]','-c:a','aac','-b:a','256k',work+'piano-40.m4a'])
  }
  run('python',['scripts/domino.py',ffmpeg,...(proof?['--proof']:[])])
}
if(!proof){
  run('python',['scripts/domino-foley.py'])
  const master=work+'domino-master.mp4'
  run(ffmpeg,['-loglevel','error','-y','-i',movie,'-i',work+'domino-fx.wav',
    '-filter_complex','[0:a]volume=0.93[m];[1:a]aresample=44100[s];[m][s]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.95:level=false[out]',
    '-map','0:v','-map','[out]','-c:v','copy','-c:a','aac','-b:a','256k','-t','40','-movflags','+faststart',master])
  const input=['-loglevel','error','-y','-threads','4','-i',master]
  run(ffmpeg,[...input,'-ss','6.64','-frames:v','1','-vf','scale=1920:1080:flags=lanczos','-q:v','2',work+'poster.jpg'])
  run(ffmpeg,[...input,'-vf','scale=1920:1080:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-threads','6',
    '-preset','veryfast','-crf','18','-maxrate','11M','-bufsize','18M','-movflags','+faststart','-c:a','copy',work+'domino-hd.mp4'])
  copyFileSync(master,'Ram-Lokesh-Showreel-4K.mp4')
  copyFileSync(work+'poster.jpg','public/studio/domino.jpg')
  copyFileSync(work+'domino-hd.mp4','public/studio/showreel.mp4')
}
