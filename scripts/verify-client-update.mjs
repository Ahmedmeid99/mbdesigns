import { access, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const mode = process.argv[2] ?? 'all'
const read = (relativePath) => readFile(path.join(root, relativePath), 'utf8')

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function assertAssets(relativePaths) {
  for (const relativePath of relativePaths) {
    const absolutePath = path.join(root, relativePath)
    await access(absolutePath)
    assert((await stat(absolutePath)).size > 5_000, `${relativePath} is missing or unexpectedly small`)
  }
}

async function home() {
  const source = await read('src/routes/index.tsx')
  assert(source.includes('<video') && source.includes('className="home-hero-media"'), 'home hero video is missing')
  assert(source.includes('/assets/video/home-hero-sequence.mp4') && source.includes('/assets/video/home-hero-sequence-mobile.mp4'), 'optimized home hero video sources are missing')
  assert(source.includes('poster="/assets/images/hero.webp"') && source.includes('preload="metadata"'), 'home hero poster or loading strategy is missing')
  const partnerPositions = [
    "['partner-29', 'Courtyard by Marriott']",
    "['partner-01', 'Mountain View']",
    "['partner-26', 'EGO Your Fashion Destination']",
    "['partner-13', 'Twinset Milano']",
    "['partner-12', 'Pinko']",
  ].map((partner) => source.indexOf(partner))
  assert(partnerPositions.every((position) => position >= 0) && partnerPositions.every((position, index) => index === 0 || position > partnerPositions[index - 1]), 'home partner order must start with hospitality, then residential, then EGO, Twinset, and Pinko retail brands')
  await assertAssets(['public/assets/video/home-hero-sequence.mp4', 'public/assets/video/home-hero-sequence-mobile.mp4'])
  console.log('client update home verification passed')
}

async function sectors() {
  const source = await read('src/portfolio-data.ts')
  const names = ['architecture', 'corporate', 'retail-commercial', 'food-beverage', 'hospitality', 'residential']
  const assets = names.map((name) => `public/assets/images/sectors/sector-${name}-bw.webp`)
  for (const name of names) assert(source.includes(`/assets/images/sectors/sector-${name}-bw.webp`), `${name} sector image is not wired`) 
  await assertAssets(assets)
  console.log('client update sectors verification passed')
}

async function hospitality() {
  const [portfolio, details, categoryRoute, detailRoute] = await Promise.all([
    read('src/portfolio-data.ts'),
    read('src/project-details.generated.ts'),
    read('src/routes/projects.$category.index.tsx'),
    read('src/routes/projects.$category.$project.tsx'),
  ])
  assert(!portfolio.includes("card('JAZZY'"), 'Jazzy still appears in Hospitality')
  assert(portfolio.includes("card('CHESS FIELD', '/assets/images/architecture-chess.webp', 'portrait', 'architecture')"), 'Chess Field replacement is missing or does not route to Architecture')
  assert(categoryRoute.includes('project.routeCategory ?? slug'), 'cross-category Chess Field grid routing is missing')
  assert(detailRoute.includes('project.routeCategory ?? categorySlug'), 'cross-category Chess Field related-project routing is missing')
  assert(portfolio.includes("card('NOVOTEL', '/assets/images/projects/novotel/novotel-marsa-alam-01.webp', 'wide')"), 'Novotel card is missing')
  assert(details.includes('"title": "NOVOTEL"') && !details.includes('"title": "JAZZY"'), 'Novotel detail did not replace Jazzy')
  const assets = Array.from({ length: 6 }, (_, index) => `public/assets/images/projects/novotel/novotel-marsa-alam-${String(index + 1).padStart(2, '0')}.webp`)
  for (const asset of assets) assert(details.includes(asset.replace('public', '')), `${asset} is not in the Novotel gallery`)
  await assertAssets(assets)
  console.log('client update hospitality verification passed')
}

async function press() {
  const [route, styles, data] = await Promise.all([
    read('src/routes/events-press.tsx'),
    read('src/styles.css'),
    read('src/press-publications.ts'),
  ])
  assert(route.includes('press-publication__pages') && route.includes('--scroll-distance') && route.includes('publication.pageCount'), 'press preview track is incomplete')
  assert(styles.includes('.press-publication:hover .press-publication__pages') && styles.includes('transition-property: transform'), 'press hover scrolling is missing')
  assert(styles.includes('object-fit: cover'), 'press pages do not fill the fixed-height cards')
  assert(data.includes('"slug": "july-2019"') && data.includes('"pageFit": "contain"'), 'July 2019 is not configured to show complete PDF pages')
  assert(route.includes("'pageFit' in publication && publication.pageFit === 'contain'") && styles.includes('.press-publication--contain:hover .press-publication__pages img') && styles.includes('.press-publication--contain:focus-visible .press-publication__pages img'), 'publication-specific full-page hover rendering is missing')
  assert(styles.includes('@media (prefers-reduced-motion: reduce)') && styles.includes('transform: none'), 'press reduced-motion fallback is missing')
  const counts = [...data.matchAll(/"pageCount":\s*(\d+)/g)].map((match) => Number(match[1]))
  assert(counts.length === 6 && counts.reduce((sum, count) => sum + count, 0) === 15, 'press publication page counts are incorrect')
  const slugs = ['fuzed-2023', 'fuzed-2022', 'fuzed', 'el-beit-april', 'cover-feature', 'july-2019']
  const assets = slugs.flatMap((slug, index) => Array.from({ length: counts[index] }, (_, page) => `public/assets/press/previews/${slug}-${page + 1}.webp`))
  await assertAssets(assets)
  for (let page = 1; page <= 4; page += 1) {
    const metadata = await sharp(path.join(root, `public/assets/press/previews/july-2019-${page}.webp`)).metadata()
    assert(metadata.width && metadata.height && metadata.height > metadata.width, `July 2019 page ${page} is not a portrait single-page preview`)
  }
  console.log('client update press verification passed')
}

const checks = { home, sectors, hospitality, press }
if (mode === 'all') {
  for (const check of Object.values(checks)) await check()
} else {
  assert(checks[mode], `unknown mode: ${mode}`)
  await checks[mode]()
}
