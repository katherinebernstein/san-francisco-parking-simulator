// The offline file embeds media by its original key. On GitHub Pages the
// game and all its media live together under the repository's subdirectory.
export function asset(path){
  if(import.meta.env?.MODE==='pages'&&path.startsWith('/art/'))return '.'+path.replace(/\.png$/,'.webp')
  return window.hillAssets?.[path]??'.'+path
}
