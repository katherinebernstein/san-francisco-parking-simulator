import {copyFileSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
// GitHub Pages serves main /docs. Only ship the media the game uses.
await build({base:'./',build:{outDir:'docs',copyPublicDir:false}})
for(const [dir,pattern] of Object.entries({
  art:/\.(png|jpg)$/,
  audio:/^(?!preview\.mp3$).*\.mp3$/,
  data:/^(union|district|neighborhoods)\.json$/
})){
  mkdirSync('docs/'+dir,{recursive:true})
  for(const name of readdirSync('public/'+dir)){
    if(pattern.test(name))copyFileSync('public/'+dir+'/'+name,'docs/'+dir+'/'+name)
  }
}
copyFileSync('node_modules/three/LICENSE','docs/three-license.txt')
writeFileSync('docs/.nojekyll','')
