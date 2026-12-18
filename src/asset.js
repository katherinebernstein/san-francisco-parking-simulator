// The offline file embeds media by its original key. On GitHub Pages the
// game and all its media live together under the repository's subdirectory.
export const asset = path => window.hillAssets?.[path] ?? '.' + path
