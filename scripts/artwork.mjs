import fs from 'node:fs'
import sharp from 'sharp'

const dir = 'public/studio/'
const dest = dir + 'editions/'
for (const folder of [dest, dir + 'thumbs']) fs.mkdirSync(folder, { recursive:true })

// The first image is the wide opening shot. The six others follow feature order.
const sets = ['forkline', 'devops', 'expenses', 'university']
const stills = []
for (const project of sets) {
  for (let j = 0; j < 7; j++) {
    const name = project + (j ? '-' + j : '') + '.webp'
    const source = dest + name
    if (project === 'forkline' || project === 'devops') {
      const photo = sharp('assets/locations/' + name.replace('.webp','.png'))
      await photo.clone().resize(3840,2160,{kernel:'lanczos3'})
        .sharpen({sigma:1.1,m1:.45,m2:1.3}).webp({quality:92,effort:4}).toFile(source)
      if (j) await photo.clone().resize(480,270).webp({quality:90}).toFile(dir+'thumbs/'+name)
    }
    stills.push({
      left:stills.length % 7 * 196, top:Math.floor(stills.length / 7)*113,
      input:await sharp(source).resize(194,110).png().toBuffer(),
    })
  }
}
await sharp({create:{width:1372,height:452,channels:3,background:'#030512'}})
  .composite(stills).jpeg({quality:95}).toFile('Ram-Lokesh-Film-Stills.jpg')
