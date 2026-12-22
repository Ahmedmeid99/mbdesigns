import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'
import { homeHeroMedia } from '../src/home-hero-media'
import { projectCategories } from '../src/portfolio-data'
import { projectDetails } from '../src/project-details.generated'
import { teamGroups } from '../src/routes/team'
import { careerOpportunities } from '../src/routes/career'
import { events } from '../src/routes/events-press'
import { pressPublications } from '../src/press-publications'
import { awardEntries, luxuryEntries } from '../src/routes/awards'

const root = process.cwd()
const services = [
  { name: 'ARCHITECTURE', scope: ['Pre-Design Concept', 'Schematic Design', '3D Modelling', 'Design Development', 'Construction Documentation'] },
  { name: 'SOFT & HARD LANDSCAPING', scope: ['Conceptual Design', 'Schematic Design', '3D Modelling', 'Design Development', 'Construction Documentation'] },
  { name: 'INTERIOR DESIGN SERVICES', scope: ['Conceptual Design', 'Schematic Design', '3D Modelling', 'Design Development', 'Tender Documentation', 'FF&E'] },
  { name: 'COST MANAGEMENT', scope: ['Research Local Materials & Rates', 'Baseline Cost Establishment', 'BOQ & Value Engineering', 'Final Bid Analysis'] },
  { name: 'PROJECT MANAGEMENT', scope: ['Project Planning & Coordination', 'Compliance with Design', 'Variation Management', 'Oversee the Procurement of Site Materials', 'Ensure Quality, Cost-Effectiveness & Timely Delivery', 'Budget & Schedule Management'] },
  { name: 'SITE SUPERVISION', scope: ['Site Inspection & Monitoring', 'Coordination of On-Site Deliverables with Stakeholders', 'Coordination with Contractors', 'Coordination Between Different Disciplines', 'Oversee Site Progress', 'Quality Assurance', 'Periodic Reports with Risks & Mitigation'] },
] as const

const aboutPrinciples = [
  { number: '01', name: 'PURPOSE', copy: 'Every decision begins with how a space should serve the people who use it.' },
  { number: '02', name: 'FUNCTION', copy: 'Planning, movement and material choices work together to make every environment effortless.' },
  { number: '03', name: 'CRAFT', copy: 'Technical precision and close attention to detail turn a strong idea into a lasting place.' },
  { number: '04', name: 'LONGEVITY', copy: 'We pursue a timeless character that remains relevant beyond trends and first impressions.' },
] as const

async function readPartnerOrder() {
  const source = await readFile(path.resolve(root, 'src/routes/index.tsx'), 'utf8')
  const block = source.slice(source.indexOf('export const partnerOrder = ['), source.indexOf('] as const', source.indexOf('export const partnerOrder = [')))
  return [...block.matchAll(/\['([^']+)',\s*(?:'([^']+)'|"([^"]+)")\]/g)].map((match) => [match[1], match[2] || match[3]] as const)
}
const mime = (filename: string) => {
  const extension = path.extname(filename).toLowerCase()
  return extension === '.pdf' ? 'application/pdf'
    : extension === '.png' ? 'image/png'
      : extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg'
        : extension === '.mp4' ? 'video/mp4' : 'image/webp'
}

const mediaCache = new Map<string, Promise<number>>()

async function createMedia(payload: Payload, sourcePath: string, alt: string) {
  const existing = await payload.find({ collection: 'media', where: { sourcePath: { equals: sourcePath } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0].id
  const filename = `${createHash('sha1').update(sourcePath).digest('hex').slice(0, 10)}-${path.basename(sourcePath)}`
  const absolute = path.resolve(root, 'public', sourcePath.replace(/^\//, ''))
  const info = await stat(absolute)
  return (await payload.create({
    collection: 'media',
    data: { alt, sourcePath },
    file: { data: await readFile(absolute), mimetype: mime(filename), name: filename, size: info.size },
  })).id
}

async function ensureMedia(payload: Payload, sourcePath: string, alt: string) {
  const active = mediaCache.get(sourcePath)
  if (active) return active
  const operation = createMedia(payload, sourcePath, alt)
  mediaCache.set(sourcePath, operation)
  try { return await operation } catch (error) { mediaCache.delete(sourcePath); throw error }
}

async function existingBy<T extends string>(payload: Payload, collection: T, field: string, value: string) {
  const result = await payload.find({ collection: collection as never, where: { [field]: { equals: value } }, limit: 1, overrideAccess: true })
  return result.docs[0] as { id: number } | undefined
}

async function main() {
  const payload = await getPayload({ config })
  const partnerOrder = await readPartnerOrder()
  const categoryIds = new Map<string, number>()
  const projectIds = new Map<string, number>()

  for (const [categoryIndex, category] of projectCategories.entries()) {
    let record = await existingBy(payload, 'project-categories', 'slug', category.slug)
    if (!record) record = await payload.create({ collection: 'project-categories', data: {
      name: category.name, slug: category.slug, sortOrder: categoryIndex,
      cardImage: await ensureMedia(payload, category.image, `${category.name} projects`),
      heroImage: await ensureMedia(payload, category.detail.hero, `${category.name} hero`),
      heroLineOne: category.detail.heroLines[0], heroLineTwo: category.detail.heroLines[1],
      subtitle: category.detail.subtitle, layout: category.detail.layout,
    } })
    categoryIds.set(category.slug, record.id)

    for (const [projectIndex, card] of category.detail.projects.entries()) {
      if (projectIds.has(card.slug)) continue
      let project = await existingBy(payload, 'projects', 'slug', card.slug)
      const detail = projectDetails.find((item) => item.slug === card.slug)
      if (!project) project = await payload.create({ collection: 'projects', draft: false, data: {
        title: card.name, slug: card.slug, categorySlug: card.routeCategory || category.slug,
        category: categoryIds.get(card.routeCategory || category.slug) || record.id,
        sortOrder: projectIndex, cardShape: card.shape,
        coverImage: await ensureMedia(payload, card.image, `${card.name} cover`),
        location: detail?.location || '',
        gallery: detail ? await Promise.all(detail.gallery.map(async (item) => ({ image: await ensureMedia(payload, item.src, `${card.name} project view`) }))) : [],
        _status: 'published',
      } })
      projectIds.set(card.slug, project.id)
    }
  }

  const groupRows: { group: number; members: { item: number }[] }[] = []
  for (const [groupIndex, group] of teamGroups.entries()) {
    let groupDoc = await existingBy(payload, 'team-groups', 'name', group.name)
    if (!groupDoc) groupDoc = await payload.create({ collection: 'team-groups', data: { name: group.name, sortOrder: groupIndex } })
    const members: { item: number }[] = []
    for (const [memberIndex, member] of group.members.entries()) {
      let memberDoc = await existingBy(payload, 'team-members', 'name', member.name)
      if (!memberDoc) memberDoc = await payload.create({ collection: 'team-members', data: {
        name: member.name, role: member.role, group: groupDoc.id, sortOrder: memberIndex,
        portrait: await ensureMedia(payload, member.image, member.name), _status: 'published',
      } })
      members.push({ item: memberDoc.id })
    }
    groupRows.push({ group: groupDoc.id, members })
  }

  const serviceRows: { item: number }[] = []
  for (const [index, service] of services.entries()) {
    let doc = await existingBy(payload, 'services', 'name', service.name)
    if (!doc) doc = await payload.create({ collection: 'services', data: {
      name: service.name, scope: service.scope.map((text) => ({ text })), sortOrder: index, _status: 'published',
    } })
    serviceRows.push({ item: doc.id })
  }

  const partnerRows: { item: number }[] = []
  for (const [index, [sourceId, name]] of partnerOrder.entries()) {
    let doc = await existingBy(payload, 'partners', 'name', name)
    if (!doc) doc = await payload.create({ collection: 'partners', data: {
      name, sortOrder: index, logo: await ensureMedia(payload, `/assets/partners/our-valued-partners-normalized/${sourceId}.webp`, `${name} logo`),
      _status: 'published',
    } })
    partnerRows.push({ item: doc.id })
  }

  const careerRows: { item: number }[] = []
  for (const [index, opportunity] of careerOpportunities.entries()) {
    let doc = await existingBy(payload, 'careers', 'title', opportunity.title)
    if (!doc) doc = await payload.create({ collection: 'careers', data: {
      title: opportunity.title, type: opportunity.type, description: opportunity.copy,
      requirements: opportunity.requirements.map((text) => ({ text })), applicationEmail: opportunity.email,
      isOpen: true, sortOrder: index, _status: 'published',
    } })
    careerRows.push({ item: doc.id })
  }

  const eventRows: { item: number }[] = []
  for (const [index, event] of events.entries()) {
    let doc = await existingBy(payload, 'events', 'slug', event.id)
    const source = (image: string | readonly [string, string]) => typeof image === 'string' ? image : `/assets/images/events/${image[0]}.webp`
    if (!doc) doc = await payload.create({ collection: 'events', data: {
      title: event.title, slug: event.id, year: event.year, partner: event.partner, sortOrder: index,
      coverImage: await ensureMedia(payload, source(event.cover), `${event.title} cover`),
      gallery: await Promise.all(event.gallery.map(async (item) => ({ image: await ensureMedia(payload, source(item), `${event.title} event`) }))),
      _status: 'published',
    } })
    eventRows.push({ item: doc.id })
  }

  const publicationRows: { item: number }[] = []
  for (const [index, publication] of pressPublications.entries()) {
    let doc = await existingBy(payload, 'press-publications', 'slug', publication.slug) as {
      id: number
      previewSlug?: string | null
      scrollDuration?: number | null
    } | undefined
    const previewSlug = 'previewSlug' in publication ? publication.previewSlug : undefined
    const scrollDuration = 'scrollDuration' in publication ? publication.scrollDuration : undefined
    if (!doc) doc = await payload.create({ collection: 'press-publications', data: {
      title: publication.title, slug: publication.slug, edition: publication.edition,
      previewSlug, scrollDuration, fileSize: publication.size, pageCount: publication.pageCount, sortOrder: index,
      pdf: await ensureMedia(payload, `/assets/press/${publication.slug}.pdf`, `${publication.title} PDF`),
      _status: 'published',
    } })
    else if ((!doc.previewSlug && previewSlug) || (!doc.scrollDuration && scrollDuration)) {
      doc = await payload.update({
        collection: 'press-publications', id: doc.id,
        data: {
          ...(!doc.previewSlug && previewSlug ? { previewSlug } : {}),
          ...(!doc.scrollDuration && scrollDuration ? { scrollDuration } : {}),
        },
      })
    }
    publicationRows.push({ item: doc.id })
  }

  const awardRows: { item: number }[] = []
  for (const [index, award] of [...awardEntries, ...luxuryEntries].entries()) {
    let doc = await existingBy(payload, 'awards', 'name', award.name)
    if (!doc) doc = await payload.create({ collection: 'awards', data: {
      name: award.name, category: award.category, description: award.copy.join('\n\n'), sortOrder: index,
      image: await ensureMedia(payload, award.image, `${award.name} award project`), _status: 'published',
    } })
    awardRows.push({ item: doc.id })
  }

  const categories = [...categoryIds.values()].map((item) => ({ item }))
  const updateIfEmpty = async (slug: 'home-page' | 'projects-page' | 'team-page' | 'awards-page' | 'events-press-page' | 'careers-page', field: string, value: unknown) => {
    const current = await payload.findGlobal({ slug, depth: 0 }) as unknown as Record<string, unknown>
    if (!Array.isArray(current[field]) || current[field].length === 0) await payload.updateGlobal({ slug, data: { [field]: value } })
  }
  await updateIfEmpty('home-page', 'services', serviceRows)
  await updateIfEmpty('home-page', 'partners', partnerRows)
  await updateIfEmpty('projects-page', 'categories', categories)
  await updateIfEmpty('team-page', 'groups', groupRows)
  await updateIfEmpty('awards-page', 'awards', awardRows)
  await updateIfEmpty('events-press-page', 'events', eventRows)
  await updateIfEmpty('events-press-page', 'publications', publicationRows)
  await updateIfEmpty('careers-page', 'opportunities', careerRows)

  const homePage = await payload.findGlobal({ slug: 'home-page', depth: 0 })
  if (!homePage.heroTitle) {
    await payload.updateGlobal({ slug: 'home-page', data: {
      heroEyebrow: '',
      heroTitle: 'ARCHITECTURE &',
      heroTitleLineTwo: 'INTERIOR DESIGN',
      heroTitleLineThree: 'THAT',
      heroTitleEmphasis: 'INSPIRES',
      heroLead: 'Award-winning environments shaped by context, precision and more than three decades of design practice.',
      heroPrimaryLabel: 'EXPLORE PROJECTS',
      heroPrimaryURL: '/projects',
      heroSecondaryLabel: 'OUR SERVICES',
      heroSecondaryURL: '/#services',
      heroVideoDesktop: await ensureMedia(payload, homeHeroMedia.desktopVideo, 'MB Designs hero film — desktop'),
      heroVideoMobile: await ensureMedia(payload, homeHeroMedia.mobileVideo, 'MB Designs hero film — mobile'),
      heroPoster: await ensureMedia(payload, homeHeroMedia.poster, 'MB Designs architectural project film'),
      metaDescription: 'MB Designs creates enduring architecture and interior environments across residential, corporate, retail and hospitality sectors.',
    } })
  } else if (!homePage.heroVideoDesktop || !homePage.heroVideoMobile) {
    await payload.updateGlobal({ slug: 'home-page', data: {
      heroVideoDesktop: homePage.heroVideoDesktop || await ensureMedia(payload, homeHeroMedia.desktopVideo, 'MB Designs hero film — desktop'),
      heroVideoMobile: homePage.heroVideoMobile || await ensureMedia(payload, homeHeroMedia.mobileVideo, 'MB Designs hero film — mobile'),
    } })
  }

  const aboutPage = await payload.findGlobal({ slug: 'about-page', depth: 0 })
  if (!aboutPage.heroTitleLineOne) {
    await payload.updateGlobal({ slug: 'about-page', data: {
      heroEyebrow: 'MB DESIGNS · ESTABLISHED 1995',
      heroTitleLineOne: 'A PRACTICE BUILT',
      heroTitleLineTwo: 'ON VISION.',
      heroLead: 'Led by founder Mohamed Badr, MB Designs brings creativity, technical knowledge and human experience together to shape purposeful, enduring spaces.',
      founderImage: await ensureMedia(payload, '/assets/images/about-founder-wide.webp', 'Mohamed Badr, founder of MB Designs'),
      founderMobileImage: await ensureMedia(payload, '/assets/images/about-founder.webp', 'Mohamed Badr, founder of MB Designs'),
      founderName: 'MOHAMED BADR',
      founderRole: 'FOUNDER & CHIEF DESIGNER',
      storyEyebrow: '01 / OUR STORY',
      storyTitleLineOne: 'THREE DECADES',
      storyTitleLineTwo: 'OF DESIGN',
      storyTitleEmphasis: 'EVOLUTION',
      storyDescription: 'A multidisciplinary practice built through collaboration, precision and a commitment to architectural excellence.',
      storyImage: await ensureMedia(payload, '/assets/images/about-story-corporate-people.webp', 'People working and arriving at a contemporary corporate building'),
      storyParagraphOne: 'Founded in 1995, MB Designs has grown into a multidisciplinary studio delivering architecture and interior solutions across corporate, hospitality, retail and residential sectors.',
      storyParagraphTwo: 'Each project is guided by collaboration, creative clarity and technical rigor. Today, the practice continues to build on that legacy by designing spaces that enrich how people live, work and connect.',
      philosophyEyebrow: '02 / OUR PHILOSOPHY',
      philosophyTitle: 'DESIGN BEYOND',
      philosophyTitleEmphasis: 'AESTHETICS.',
      philosophyDescription: 'Exceptional spaces should inspire, function effortlessly and express the identity of the people and organizations they serve.',
      philosophyImage: await ensureMedia(payload, '/assets/images/about-philosophy-hospitality-resort-v2.webp', 'Contemporary hospitality resort entrance with landscaped gardens and arriving guests'),
      principles: aboutPrinciples.map((item) => ({ ...item })),
      directionEyebrow: '03 / PURPOSE & DIRECTION',
      directionTitle: 'WHAT GUIDES THE',
      directionTitleEmphasis: 'PRACTICE',
      directionDescription: 'A clear mission for today and an ambitious vision for the future of the built environment.',
      missionLabel: '01 / MISSION',
      missionTitle: 'CREATE MEANINGFUL SPACES',
      missionCopy: 'Our mission is to elevate human experience through thoughtful architecture, timeless interiors and uncompromising quality, transforming vision into lasting value for clients and communities.',
      visionLabel: '02 / VISION',
      visionTitle: 'SHAPE HOW PEOPLE EXPERIENCE SPACE',
      visionCopy: 'Our vision is to advance architecture and interior design through innovation, creativity and purpose, setting a higher standard for how people live, work and connect.',
      metaDescription: 'Discover the story, philosophy and vision behind MB Designs, founded in 1995 by Mohamed Badr.',
    } })
  }
  console.info(`CMS seed complete: ${categoryIds.size} categories, ${projectIds.size} projects.`)
}

await main()
process.exit(0)
