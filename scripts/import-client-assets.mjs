import { execFile } from 'node:child_process'
import { mkdir, readdir, rm } from 'node:fs/promises'
import { promisify } from 'node:util'
import path from 'node:path'
import sharp from 'sharp'

const run = promisify(execFile)
const [sectorSource, novotelSource] = process.argv.slice(2)

if (!sectorSource || !novotelSource) {
  throw new Error('Usage: node scripts/import-client-assets.mjs <sector-source> <novotel-source>')
}

const root = process.cwd()
const sectorOutput = path.join(root, 'public', 'assets', 'images', 'sectors')
const novotelOutput = path.join(root, 'public', 'assets', 'images', 'projects', 'novotel')
const previewOutput = path.join(root, 'public', 'assets', 'press', 'previews')
const tempOutput = path.join(root, 'tmp', 'pdfs', 'client-update')

await Promise.all([
  mkdir(sectorOutput, { recursive: true }),
  mkdir(novotelOutput, { recursive: true }),
  mkdir(previewOutput, { recursive: true }),
  mkdir(tempOutput, { recursive: true }),
])

const sectors = [
  ['Image_06_BW.jpg', 'sector-architecture-bw.webp'],
  ['Image_05_BW.jpg', 'sector-corporate-bw.webp'],
  ['Image_04_BW.jpg', 'sector-retail-commercial-bw.webp'],
  ['Image_02_BW.jpg', 'sector-food-beverage-bw.webp'],
  ['Image_01_BW.jpg', 'sector-hospitality-bw.webp'],
  ['Image_03_BW.jpg', 'sector-residential-bw.webp'],
]

for (const [source, output] of sectors) {
  await sharp(path.join(sectorSource, source))
    .resize({ width: 1400, height: 1400, fit: 'cover', position: 'centre', withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(sectorOutput, output))
}

const novotelFiles = [
  'handicapp0002.jpg.jpeg',
  'king room0001.jpg.jpeg',
  'Novotel Marsa Alam Interior Day0000.jpg.jpeg',
  'Novotel Marsa Alam Interior Day0003.jpg.jpeg',
  'Novotel Marsa Alam Interior Day0011.jpg.jpeg',
  'Novotel Marsa Alam0034.jpg (1).jpeg',
]

for (const [index, source] of novotelFiles.entries()) {
  await sharp(path.join(novotelSource, source))
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(novotelOutput, `novotel-marsa-alam-${String(index + 1).padStart(2, '0')}.webp`))
}

const publications = {
  'fuzed-2023': 4,
  'fuzed-2022': 2,
  fuzed: 2,
  'el-beit-april': 2,
  'cover-feature': 1,
  'july-2019': 4,
}

for (const [slug, pageCount] of Object.entries(publications)) {
  const publicationTemp = path.join(tempOutput, slug)
  await mkdir(publicationTemp, { recursive: true })
  await run('pdftoppm', [
    '-f', '1', '-l', String(pageCount), '-jpeg', '-jpegopt', 'quality=88', '-r', '96',
    path.join(root, 'public', 'assets', 'press', `${slug}.pdf`),
    path.join(publicationTemp, 'page'),
  ])
  const pages = (await readdir(publicationTemp)).filter((file) => file.endsWith('.jpg')).sort()
  if (pages.length !== pageCount) throw new Error(`${slug}: expected ${pageCount} rendered pages, found ${pages.length}`)

  if (slug === 'july-2019') {
    const coverPath = path.join(publicationTemp, pages[0])
    const spreadPath = path.join(publicationTemp, pages[1])
    const finalPagePath = path.join(publicationTemp, pages[3])
    const spreadMetadata = await sharp(spreadPath).metadata()
    if (!spreadMetadata.width || !spreadMetadata.height) throw new Error('july-2019: missing spread dimensions')
    const halfWidth = Math.floor(spreadMetadata.width / 2)
    const julyPages = [
      { source: coverPath, trim: true },
      { source: spreadPath, extract: { left: 0, top: 0, width: halfWidth, height: spreadMetadata.height } },
      { source: spreadPath, extract: { left: spreadMetadata.width - halfWidth, top: 0, width: halfWidth, height: spreadMetadata.height } },
      { source: finalPagePath },
    ]

    for (const [index, page] of julyPages.entries()) {
      let pipeline = sharp(page.source)
      if (page.extract) pipeline = pipeline.extract(page.extract)
      if (page.trim) pipeline = pipeline.trim({ background: '#fff', threshold: 12 })
      await pipeline
        .resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(path.join(previewOutput, `${slug}-${index + 1}.webp`))
    }
    continue
  }

  for (const [index, page] of pages.entries()) {
    await sharp(path.join(publicationTemp, page))
      .resize({ width: 640, withoutEnlargement: true })
      .webp({ quality: 76 })
      .toFile(path.join(previewOutput, `${slug}-${index + 1}.webp`))
  }
}

await rm(tempOutput, { recursive: true, force: true })
console.log('client assets imported')
