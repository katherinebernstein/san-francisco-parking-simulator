import {copyFileSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import sharp from 'sharp'
import {build} from 'vite'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
// GitHub Pages serves main /docs. Only ship the media the game uses.
await build({base:'./',mode:'pages',build:{outDir:'docs',copyPublicDir:false}})
const textures=[]
for(const [dir,pattern] of Object.entries({
  art:/\.(png|jpg)$/,
  audio:/^(?!preview\.mp3$).*\.mp3$/,
  data:/^(union|district|neighborhoods)\.json$/
})){
  mkdirSync('docs/'+dir,{recursive:true})
  for(const name of readdirSync('public/'+dir)){
    if(!pattern.test(name))continue
    // Keep the source art and offline game untouched. Only compress the
    // large PNG textures for web delivery, at full size with lossless alpha.
    if(dir==='art'&&name.endsWith('.png')){
      textures.push(sharp('public/art/'+name)
        .webp({quality:94,alphaQuality:100,smartSubsample:true})
        .toFile('docs/art/'+name.replace(/\.png$/,'.webp')))
    }else copyFileSync('public/'+dir+'/'+name,'docs/'+dir+'/'+name)
  }
}
await Promise.all(textures)
copyFileSync('node_modules/three/LICENSE','docs/three-license.txt')
copyFileSync('public/sf-preview.jpg','docs/sf-preview.jpg')
writeFileSync('docs/.nojekyll','')
