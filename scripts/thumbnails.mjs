import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { projectsData } from '../src/data/portfolioData.js'

await mkdir('public/studio/thumbs', { recursive: true })
for (const project of projectsData) {
  for (let i = 0; i < project.features.length; i++) {
    const source = project.image.replace('.webp', '-' + (i + 1) + '.webp')
    await sharp('public/' + source).resize(480).webp({ quality: 87 })
      .toFile('public/' + source.replace('/editions/', '/thumbs/'))
  }
}
