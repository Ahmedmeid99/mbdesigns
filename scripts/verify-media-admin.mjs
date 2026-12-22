import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}

const mode = process.argv[2]
const collections = read('src/cms/collections.ts')
const pressRoute = read('src/routes/events-press.tsx')
const overrides = read('src/payload-overrides.css')

if (mode === 'press-gallery') {
  const pressConfig = collections.split("slug: 'press-publications'")[1]?.split('export const Careers')[0] || ''
  assert(/name:\s*['"]gallery['"]/.test(pressConfig), 'Press gallery field is missing')
  assert(/relationTo:\s*['"]media['"]/.test(pressConfig), 'Press gallery must relate to media')
  assert(/hasMany:\s*true/.test(pressConfig), 'Press gallery must accept multiple images')
  assert(/isSortable:\s*true/.test(pressConfig), 'Press gallery must preserve drag order')
  console.log('press gallery verification passed')
} else if (mode === 'press-rendering') {
  assert(/press.*gallery|gallery.*press/is.test(pressRoute), 'Press route does not render gallery data')
  assert(/overflow|scroll|marquee|carousel/is.test(pressRoute), 'Press gallery has no scroll interaction')
  console.log('press rendering verification passed')
} else if (mode === 'media-views') {
  const mediaView = `${read('src/cms/admin/MediaGridView.tsx')}\n${read('src/cms/admin/MediaViewSwitcher.tsx')}`
  assert(/grid/i.test(mediaView), 'Media grid view is missing')
  assert(/table/i.test(mediaView), 'Media table option is missing')
  assert(/MediaGridView/.test(collections), 'Media admin is not wired to the custom view')
  console.log('media views verification passed')
} else if (mode === 'lazy-images') {
  const mediaView = read('src/cms/admin/MediaViewSwitcher.tsx')
  assert(/loading=['"]lazy['"]/.test(mediaView), 'Grid thumbnails are not lazy loaded')
  assert(/sizes=/.test(mediaView), 'Grid thumbnails do not define responsive sizes')
  assert(/aspect-ratio|object-fit/.test(read('src/cms/admin/media-grid.css')), 'Grid thumbnails are not bounded')
  console.log('lazy image verification passed')
} else if (mode === 'overflow-menu') {
  assert(/array-field__header-action[\s\S]*width:\s*2rem/.test(overrides), 'Array overflow target is not 32px')
  assert(/blocks-field__header-action[\s\S]*width:\s*2rem/.test(overrides), 'Blocks overflow target is not 32px')
  assert(/header-action[\s\S]*\.icon[\s\S]*width:\s*1rem/.test(overrides), 'Overflow glyph is not 16px')
  console.log('overflow menu verification passed')
} else {
  throw new Error(`Unknown verification mode: ${mode}`)
}
