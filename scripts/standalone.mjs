import { readFile, writeFile, readdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { profileData, educationData, certificationsData, projectsData } from '../src/data/portfolioData.js'

const types = {
  '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.wav':'audio/wav',
}
const read = (path, encoding = 'utf8') => readFile(join('dist', path), encoding)
const encoded = path => read(path, 'base64')
const url = async path => 'data:' + types[extname(path)] + ';base64,' + await encoded(path)

const studio = (await readdir('dist/studio')).map(name => './studio/' + name)
const media = [
  profileData.resumeUrl, profileData.avatar,
  ...[...projectsData, ...educationData, ...certificationsData].map(item => item.image),
  ...projectsData.flatMap(p => p.features.map((_, i) => p.image.replace('.webp', '-' + (i+1) + '.webp'))),
  './studio/rl.svg', './studio/domino.jpg', './studio/showreel.mp4',
  './studio/press.wav', './studio/arrival.wav',
]
const files = {}
for (const path of media) files[path] = [types[extname(path)], await encoded(path)]

let page = await read('index.html')
const [, jsPath] = page.match(/<script type="module"[^>]* src="([^"]+)"/)
const [, cssPath] = page.match(/<link rel="stylesheet"[^>]* href="([^"]+)"/)
const script = await read(jsPath)
let css = await read(cssPath)
for (const path of studio.filter(name => name.endsWith('.woff2'))) {
  css = css.replaceAll('.' + path, await url(path))
}
if (/url\(["']?(?!data:)[./]/.test(css)) throw Error('The stylesheet uses a file that is not embedded.')

function unpack(resources) {
  window.portfolioFiles = {}
  for (const path of Object.keys(resources)) {
    Object.defineProperty(window.portfolioFiles, path, {
      configurable: true,
      get() {
        const [type, base64] = resources[path]
        const raw = atob(base64)
        const bytes = new Uint8Array(raw.length)
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
        const value = URL.createObjectURL(new Blob([bytes], { type }))
        Object.defineProperty(window.portfolioFiles, path, { value })
        delete resources[path]
        return value
      },
    })
  }
}

const bootstrap = '(' + unpack.toString() + ')(' + JSON.stringify(files) + ');'
page = page
  .replace('./studio/rl.svg', await url('./studio/rl.svg'))
  .replace(/<link rel="preload"[^>]*>/g, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace('</body>', () => '<script type="module">' + bootstrap + '\n' +
    script.replace(/<\/script/gi, '<\\/script') + '</script></body>')

await writeFile('Ram-Lokesh-Portfolio.html', page)
console.log('Created Ram-Lokesh-Portfolio.html with ' + media.length + ' embedded files')
