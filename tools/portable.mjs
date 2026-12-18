import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
mkdirSync('release', { recursive: true })
const load = path => readFileSync('dist/' + path, 'utf8')
const save = (name, html) => writeFileSync('release/' + name + '.html', html)
const mime = { '.jpg':'image/jpeg', '.png':'image/png', '.mp3':'audio/mpeg', '.json':'application/json' }
function uri(path) {
  return 'data:' + mime[extname(path)] + ';base64,' + readFileSync('dist/' + path).toString('base64')
}
const game = { '/data/neighborhoods.json': uri('data/neighborhoods.json'), '/data/union.json': uri('data/union.json'), '/data/district.json': uri('data/district.json') }
for (const file of readdirSync('dist/art')) game['/art/' + file] = uri('art/' + file)
for (const file of readdirSync('dist/audio').filter(n => n.endsWith('.mp3'))) {
  if (file !== 'preview.mp3') game['/audio/' + file] = uri('audio/' + file)
}
const page = load('index.html')
  .replace(/<link rel="stylesheet"[^>]*href="(.*?)"[^>]*>/, (_, file) => '<style>' + load(file) + '</style>')
  .replace(/<script type="module"[^>]*src="(.*?)"[^>]*><\/script>/, (_, file) =>
    '<script type="module">window.hillAssets=' + JSON.stringify(game) + ';\n' +
    load(file).replace(/<\/script/gi, '<\\/script') + '\n</script>')
if (!page.includes('window.hillAssets=') || page.includes('href="/assets/')) throw Error('Unexpected Vite output')
save('San Francisco Parking Simulator', page)

await import('./reports.mjs')
