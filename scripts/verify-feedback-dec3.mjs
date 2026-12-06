import { access, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const mode = process.argv[2] ?? 'all'
const read = (relativePath) => readFile(path.join(root, relativePath), 'utf8')

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function assertOrdered(source, values, message) {
  const positions = values.map((value) => source.indexOf(value))
  assert(positions.every((position) => position >= 0), `${message}: a required value is missing`)
  assert(positions.every((position, index) => index === 0 || position > positions[index - 1]), message)
}

function assertAbsent(source, value, positiveControl, message) {
  assert(positiveControl.includes(value), `invalid positive control for ${value}`)
  assert(!source.includes(value), message)
}

async function assertAsset(relativePath) {
  const absolutePath = path.join(root, relativePath)
  await access(absolutePath)
  assert((await stat(absolutePath)).size > 5_000, `${relativePath} is missing or unexpectedly small`)
}

async function portfolioCopy() {
  const [home, styles] = await Promise.all([read('src/routes/index.tsx'), read('src/styles.css')])
  assertOrdered(home, [
    'home-project-feature__discipline">ARCHITECTURE · INTERIORS',
    '<strong>EXPLORE THE PORTFOLIO</strong>',
    'home-project-feature__markets">CAIRO · DUBAI',
  ], 'portfolio caption order must be discipline, heading, then markets')
  assert(styles.includes('"discipline discipline"') && styles.includes('"markets markets"'), 'portfolio caption grid areas are incomplete')
  console.log('feedback portfolio copy verification passed')
}

async function designEvolution() {
  const [about, styles] = await Promise.all([read('src/routes/about.tsx'), read('src/styles.css')])
  assert(about.includes('src="/assets/images/about-story-corporate-people.webp"'), 'Design Evolution does not use the requested corporate people image')
  assert(about.includes('Founded in 1995') && about.includes('Each project is guided by collaboration'), 'Design Evolution paragraphs changed unexpectedly')
  const firstParagraphRule = styles.match(/\.about-v2-story-copy p:first-child\s*\{[^}]+\}/s)?.[0] ?? ''
  const secondParagraphRule = styles.match(/\.about-v2-story-copy p:nth-child\(2\)\s*\{[^}]+\}/s)?.[0] ?? ''
  assert(firstParagraphRule.includes('font-size: 23px') && firstParagraphRule.includes('font-weight: 700'), 'the first Design Evolution paragraph is not restored to its original bold style')
  assert(secondParagraphRule.includes('font-family: sans-serif') && secondParagraphRule.includes('font-size: 18px') && secondParagraphRule.includes('font-weight: 500'), 'the second Design Evolution paragraph does not use the requested typography')
  await assertAsset('public/assets/images/about-story-corporate-people.webp')
  console.log('feedback design evolution verification passed')
}

async function sectorDiversity() {
  const [home, network, about] = await Promise.all([read('src/routes/index.tsx'), read('src/components/HomeNetwork.tsx'), read('src/routes/about.tsx')])
  const sectors = [...home.matchAll(/data-sector="([^"]+)"/g), ...network.matchAll(/data-sector="([^"]+)"/g), ...about.matchAll(/data-sector="([^"]+)"/g)].map((match) => match[1])
  const expected = ['architecture', 'residential', 'retail-and-commercial', 'hospitality', 'food-and-beverage', 'corporate', 'hospitality']
  assert(sectors.length === expected.length, `expected ${expected.length} sector-tagged project images, found ${sectors.length}`)
  assert(expected.every((sector, index) => sectors[index] === sector), `project image sequence is ${sectors.join(' -> ')}`)
  assert(sectors.every((sector, index) => index === 0 || sector !== sectors[index - 1]), 'consecutive project images repeat the same sector')
  const projectImages = [
    '/assets/images/home-work-architecture.webp',
    '/assets/images/home-studio-residential-empty.webp',
    '/assets/images/home-sectors-retail-commercial.webp',
    '/assets/images/home-recognition-hospitality-resort.webp',
    '/assets/images/valued-partners-fnb-wide.webp',
    '/assets/images/about-story-corporate-people.webp',
    '/assets/images/about-philosophy-hospitality-resort-v2.webp',
  ]
  const combined = `${home}\n${network}\n${about}`
  assert(new Set(projectImages).size === projectImages.length, 'a project image path is repeated in the Home/About sequence')
  for (const image of projectImages) {
    assert(combined.split(image).length === 2, `project image must be used exactly once: ${image}`)
  }
  assert(home.includes('/assets/images/home-sectors-retail-commercial.webp') && home.includes('/assets/images/home-recognition-hospitality-resort.webp') && network.includes('/assets/images/valued-partners-fnb-wide.webp'), 'Home retail, hospitality or F&B imagery is missing')
  assert(about.includes('/assets/images/about-story-corporate-people.webp') && about.includes('/assets/images/about-philosophy-hospitality-resort-v2.webp'), 'About corporate people or hospitality imagery is missing')
  console.log('feedback sector diversity verification passed')
}

async function services() {
  const [home, styles] = await Promise.all([read('src/routes/index.tsx'), read('src/styles.css')])
  const required = [
    'ARCHITECTURE', 'Pre-Design Concept', 'Construction Documentation',
    'SOFT & HARD LANDSCAPING', 'Conceptual Design',
    'INTERIOR DESIGN SERVICES', 'Tender Documentation', 'FF&E',
    'COST MANAGEMENT', 'Research Local Materials & Rates', 'Baseline Cost Establishment', 'BOQ & Value Engineering', 'Final Bid Analysis',
    'PROJECT MANAGEMENT', 'Project Planning & Coordination', 'Compliance with Design', 'Variation Management', 'Oversee the Procurement of Site Materials', 'Ensure Quality, Cost-Effectiveness & Timely Delivery', 'Budget & Schedule Management',
    'SITE SUPERVISION', 'Site Inspection & Monitoring', 'Coordination of On-Site Deliverables with Stakeholders', 'Coordination with Contractors', 'Coordination Between Different Disciplines', 'Oversee Site Progress', 'Quality Assurance', 'Periodic Reports with Risks & Mitigation',
  ]
  for (const value of required) assert(home.includes(value), `missing service content: ${value}`)
  assertOrdered(home, ['<HomeNetwork />', 'id="selected-clients"', 'id="services"', '<LocationsMap />'], 'Valued Partners, Selected Clients, Services and Connected by Design must remain in the requested order')
  assert(styles.includes('.home-services-grid') && styles.includes('grid-template-columns: repeat(3, minmax(0, 1fr))'), 'desktop services layout is missing')
  assert(styles.includes('@media (max-width: 640px)') && styles.includes('.home-services-grid { grid-template-columns: 1fr; }'), 'mobile services layout is missing')
  console.log('feedback services verification passed')
}

async function numbering() {
  const [projects, category, awards] = await Promise.all([
    read('src/routes/projects.index.tsx'),
    read('src/routes/projects.$category.index.tsx'),
    read('src/routes/awards.tsx'),
  ])
  assertAbsent(projects, 'className="project-category-number"', '<span className="project-category-number">01</span>', 'Projects sector title numbering is still rendered')
  assertAbsent(category, 'className="detail-project-number"', '<span className="detail-project-number">01</span>', 'sector project title numbering is still rendered')
  assertAbsent(awards, '{entry.number}', '<span>{entry.number}</span>', 'award title numbering is still rendered')
  assertAbsent(awards, "number: '01'", "number: '01'", 'award entry number data is still present')
  assertAbsent(awards, 'String(projectIndex + 1).padStart', 'String(projectIndex + 1).padStart', 'featured award project numbering is still rendered')
  console.log('feedback numbering verification passed')
}

async function sectorCovers() {
  const source = await read('src/portfolio-data.ts')
  assert(source.includes("image: '/assets/images/sectors/sector-architecture-whatsapp.webp'"), 'the requested Architecture image is not wired to the Projects sector card')
  await assertAsset('public/assets/images/sectors/sector-architecture-whatsapp.webp')
  const covers = [
    'architecture-hero.webp',
    'projects-corporate.webp',
    'projects-retail.webp',
    'projects-fnb.webp',
    'projects-hospitality.webp',
    'projects-residential.webp',
  ]
  for (const cover of covers) {
    assert(source.includes(`hero: '/assets/images/${cover}'`), `${cover} is not wired as a sector hero`)
    await assertAsset(`public/assets/images/${cover}`)
  }
  assertAbsent(source, "hero: '/assets/images/projects/beb217_", "hero: '/assets/images/projects/beb217_example.webp'", 'an individual portfolio project is still used as a sector hero')
  assertAbsent(source, "hero: '/assets/images/residential-04.webp'", "hero: '/assets/images/residential-04.webp'", 'the residential project card is still reused as the sector hero')
  console.log('feedback sector cover verification passed')
}

async function teamName() {
  const source = await read('src/routes/team.tsx')
  assert(source.includes("name: 'HUSSAM ZINAL', role: 'SENIOR ID / TECHNICAL OFFICE MANAGER', image: portrait('beb217_cf520a2ae1e04e5c863bc1b7e7e05264'"), 'Hussam Zinal name, role, or portrait changed incorrectly')
  assertAbsent(source, 'HUSSM ZINAL', 'HUSSM ZINAL', 'the misspelled HUSSM ZINAL remains')
  console.log('feedback team name verification passed')
}

const checks = {
  'portfolio-copy': portfolioCopy,
  'design-evolution': designEvolution,
  'sector-diversity': sectorDiversity,
  services,
  numbering,
  'sector-covers': sectorCovers,
  'team-name': teamName,
}

if (mode === 'all') {
  for (const check of Object.values(checks)) await check()
} else {
  assert(checks[mode], `unknown mode: ${mode}`)
  await checks[mode]()
}
