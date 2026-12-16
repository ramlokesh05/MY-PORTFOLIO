import { readFile, writeFile, readdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { profileData, educationData, certificationsData, projectsData } from '../src/data/portfolioData.js'

const types = {
  '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.avif': 'image/avif', '.woff2': 'font/woff2',
}
const read = (path, encoding = 'utf8') => readFile(join('dist', path), encoding)
const encoded = path => read(path, 'base64')
const url = async path => 'data:' + types[extname(path)] + ';base64,' + await encoded(path)

const studio = (await readdir('dist/studio')).map(name => './studio/' + name)
const media = [
  profileData.avatar, profileData.resumeUrl,
  ...[...projectsData, ...educationData, ...certificationsData].map(item => item.image),
  ...studio.filter(path => types[extname(path)]?.startsWith('image/')),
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
  for (const [path, [type, base64]] of Object.entries(resources)) {
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    window.portfolioFiles[path] = URL.createObjectURL(new Blob([bytes], { type }))
  }
}

const bootstrap = '(' + unpack.toString() + ')(' + JSON.stringify(files) + ');'
page = page
  .replace('./studio/mark.png', await url('./studio/mark.png'))
  .replace(/<link rel="preload"[^>]*>/g, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace('</body>', () => '<script type="module">' + bootstrap + '\n' +
    script.replace(/<\/script/gi, '<\\/script') + '</script></body>')

await writeFile('Ram-Lokesh-Portfolio.html', page)
console.log('Created Ram-Lokesh-Portfolio.html with ' + media.length + ' embedded files')
