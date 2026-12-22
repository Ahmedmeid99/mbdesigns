import { createServerFn } from '@tanstack/react-start'
import { pressPublications } from '../press-publications'

type MediaValue = {
  url?: string | null
  sourcePath?: string | null
  width?: number | null
  height?: number | null
  alt?: string
  filesize?: number | null
} | number | null | undefined
const media = (value: MediaValue) => typeof value === 'object' && value
  ? {
      // Seeded media already lives in /public. Prefer that stable URL and use
      // Payload's file endpoint for media uploaded later through the CMS.
      src: value.sourcePath || value.url || '',
      width: value.width || 1600,
      height: value.height || 1000,
      alt: value.alt || '',
      filesize: value.filesize || null,
    }
  : null

const formatFileSize = (bytes?: number | null) => {
  if (!bytes) return ''
  const megabytes = bytes / (1024 * 1024)
  return `${megabytes >= 10 ? megabytes.toFixed(0) : megabytes.toFixed(1)} MB`
}

async function payloadClient() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

export const getCMSSiteSettings = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
    return {
      contactEmail: settings.contactEmail || '',
      socialLinks: (settings.socialLinks || []).map((item) => ({
        label: item.label,
        url: item.url,
      })),
      offices: (settings.offices || []).map((office) => ({
        name: office.name,
        address: office.address,
        mapUrl: office.mapUrl || '',
      })),
    }
  } catch {
    return null
  }
})

export const getCMSProjects = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [categoryResult, projectResult, page] = await Promise.all([
      payload.find({ collection: 'project-categories', sort: ['sortOrder', 'id'], pagination: false, depth: 1, overrideAccess: false }),
      payload.find({ collection: 'projects', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, depth: 1, draft: false, overrideAccess: false }),
      payload.findGlobal({ slug: 'projects-page', depth: 1, overrideAccess: false }),
    ])
    if (!projectResult.docs.length) return null
    // The global preserves the editor's drag order, but at depth 1 its related
    // category only contains upload IDs. Resolve that order against the fully
    // populated collection query so cardImage and heroImage remain usable.
    const categoryById = new Map(categoryResult.docs.map((category) => [category.id, category]))
    const requestedIds = (page.categories || []).flatMap((row) => {
      if (typeof row.item === 'number') return [row.item]
      return row.item?.id ? [row.item.id] : []
    })
    const requested = requestedIds.flatMap((id) => {
      const category = categoryById.get(id)
      return category ? [category] : []
    })
    const categories = requested.length ? requested : categoryResult.docs
    return categories.map((category) => {
      const cardImage = media(category.cardImage as MediaValue)
      const heroImage = media(category.heroImage as MediaValue)
      const projects = projectResult.docs.filter((project) =>
        typeof project.category === 'object' && project.category?.id === category.id,
      )
      return {
        slug: category.slug, name: category.name, image: cardImage?.src || '',
        detail: {
          hero: heroImage?.src || '',
          heroLines: [category.heroLineOne, category.heroLineTwo] as [string, string],
          subtitle: category.subtitle, layout: category.layout,
          projects: projects.map((project) => ({
            name: project.title, slug: project.slug, routeCategory: project.categorySlug,
            shape: project.cardShape, image: media(project.coverImage as MediaValue)?.src || '',
          })),
        },
      }
    })
  } catch { return null }
})

export const getCMSProject = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    try {
      const payload = await payloadClient()
      const result = await payload.find({
        collection: 'projects', where: { and: [{ slug: { equals: data.slug } }, { _status: { equals: 'published' } }] },
        limit: 1, depth: 1, draft: false, overrideAccess: false,
      })
      const project = result.docs[0]
      if (!project) return null
      const cover = media(project.coverImage as MediaValue)
      const gallery = (project.gallery || []).flatMap((row) => {
        const image = media(row.image as MediaValue)
        return image ? [image] : []
      })
      return {
        title: project.title, slug: project.slug, category: project.categorySlug,
        sector: typeof project.category === 'object' ? project.category.name : project.categorySlug,
        location: project.location || '', space: project.space || '',
        scopeOfWork: project.scopeOfWork || '', description: project.description || '',
        gallery: [...(cover ? [cover] : []), ...gallery.filter((item) => item.src !== cover?.src)],
      }
    } catch { return null }
  })

export const getCMSTeam = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [groupResult, memberResult, page] = await Promise.all([
      payload.find({ collection: 'team-groups', sort: ['sortOrder', 'id'], pagination: false, overrideAccess: false }),
      payload.find({ collection: 'team-members', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, depth: 1, draft: false, overrideAccess: false }),
      payload.findGlobal({ slug: 'team-page', depth: 2, overrideAccess: false }),
    ])
    if (!memberResult.docs.length) return null
    if (page.groups?.length) return page.groups.map((row) => ({
      name: typeof row.group === 'object' ? row.group.name : '',
      members: (row.members || []).flatMap((memberRow) => {
        const member = typeof memberRow.item === 'object' ? memberRow.item : null
        const portrait = member ? media(member.portrait as MediaValue) : null
        return member ? [{ name: member.name, role: member.role, image: portrait?.src || '' }] : []
      }),
    }))
    return groupResult.docs.map((group) => ({
      name: group.name,
      members: memberResult.docs.filter((member) => typeof member.group === 'object' && member.group?.id === group.id)
        .map((member) => ({ name: member.name, role: member.role, image: media(member.portrait as MediaValue)?.src || '' })),
    }))
  } catch { return null }
})

export const getCMSAbout = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const page = await payload.findGlobal({ slug: 'about-page', depth: 1, overrideAccess: false })
    const founderImage = media(page.founderImage as MediaValue)
    const founderMobileImage = media(page.founderMobileImage as MediaValue)
    const storyImage = media(page.storyImage as MediaValue)
    const philosophyImage = media(page.philosophyImage as MediaValue)

    return {
      heroEyebrow: page.heroEyebrow || '',
      heroTitleLineOne: page.heroTitleLineOne || '',
      heroTitleLineTwo: page.heroTitleLineTwo || '',
      heroLead: page.heroLead || '',
      founderImage,
      founderMobileImage,
      founderName: page.founderName || '',
      founderRole: page.founderRole || '',
      storyEyebrow: page.storyEyebrow || '',
      storyTitleLineOne: page.storyTitleLineOne || '',
      storyTitleLineTwo: page.storyTitleLineTwo || '',
      storyTitleEmphasis: page.storyTitleEmphasis || '',
      storyDescription: page.storyDescription || '',
      storyImage,
      storyParagraphOne: page.storyParagraphOne || '',
      storyParagraphTwo: page.storyParagraphTwo || '',
      philosophyEyebrow: page.philosophyEyebrow || '',
      philosophyTitle: page.philosophyTitle || '',
      philosophyTitleEmphasis: page.philosophyTitleEmphasis || '',
      philosophyDescription: page.philosophyDescription || '',
      philosophyImage,
      principles: (page.principles || []).map((item, index) => ({
        number: item.number || String(index + 1).padStart(2, '0'),
        name: item.name,
        copy: item.copy,
      })),
      directionEyebrow: page.directionEyebrow || '',
      directionTitle: page.directionTitle || '',
      directionTitleEmphasis: page.directionTitleEmphasis || '',
      directionDescription: page.directionDescription || '',
      missionLabel: page.missionLabel || '',
      missionTitle: page.missionTitle || '',
      missionCopy: page.missionCopy || '',
      visionLabel: page.visionLabel || '',
      visionTitle: page.visionTitle || '',
      visionCopy: page.visionCopy || '',
      metaDescription: page.metaDescription || '',
    }
  } catch { return null }
})

export const getCMSHome = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [serviceResult, partnerResult, page] = await Promise.all([
      payload.find({ collection: 'services', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, overrideAccess: false }),
      payload.find({ collection: 'partners', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, depth: 1, overrideAccess: false }),
      payload.findGlobal({ slug: 'home-page', depth: 2, overrideAccess: false }),
    ])
    const order = <T extends { id: number }>(rows: { item?: number | T | null }[] | null | undefined, fallback: T[]) => {
      const selected = (rows || []).flatMap((row) => typeof row.item === 'object' && row.item ? [row.item] : [])
      return selected.length ? selected : fallback
    }
    const services = order(page.services, serviceResult.docs).map((service) => ({
      name: service.name, scope: (service.scope || []).map((row) => row.text),
    }))
    const partners = order(page.partners, partnerResult.docs).map((partner) => ({
      name: partner.name, image: media(partner.logo as MediaValue)?.src || '',
    }))
    const poster = media(page.heroPoster as MediaValue)
    const desktopVideo = media(page.heroVideoDesktop as MediaValue)
    const mobileVideo = media(page.heroVideoMobile as MediaValue)
    const hero = {
      eyebrow: page.heroEyebrow || '',
      titleLineOne: page.heroTitle || '',
      titleLineTwo: page.heroTitleLineTwo || '',
      titleLineThree: page.heroTitleLineThree || '',
      titleEmphasis: page.heroTitleEmphasis || '',
      lead: page.heroLead || '',
      primaryLabel: page.heroPrimaryLabel || '',
      primaryURL: page.heroPrimaryURL || '',
      secondaryLabel: page.heroSecondaryLabel || '',
      secondaryURL: page.heroSecondaryURL || '',
      desktopVideo: desktopVideo?.src || '',
      mobileVideo: mobileVideo?.src || '',
      poster: poster?.src || '',
    }
    return services.length || partners.length || hero.titleLineOne ? { hero, services, partners } : null
  } catch { return null }
})

export const getCMSCareers = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [result, page] = await Promise.all([
      payload.find({ collection: 'careers', where: { and: [{ _status: { equals: 'published' } }, { isOpen: { equals: true } }] }, sort: ['sortOrder', 'id'], pagination: false, overrideAccess: false }),
      payload.findGlobal({ slug: 'careers-page', depth: 1, overrideAccess: false }),
    ])
    const ordered = (page.opportunities || []).flatMap((row) => typeof row.item === 'object' ? [row.item] : [])
    const docs = ordered.length ? ordered : result.docs
    return docs.length ? docs.map((item) => ({
      title: item.title, type: item.type, copy: item.description || '', email: item.applicationEmail,
      requirements: (item.requirements || []).map((row) => row.text),
    })) : null
  } catch { return null }
})

export const getCMSEventsPress = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [eventResult, pressResult, page] = await Promise.all([
      payload.find({ collection: 'events', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, depth: 1, overrideAccess: false }),
      payload.find({ collection: 'press-publications', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, depth: 1, overrideAccess: false }),
      payload.findGlobal({ slug: 'events-press-page', depth: 2, overrideAccess: false }),
    ])
    const ordered = <T extends { id: number }>(rows: { item?: number | T | null }[] | null | undefined, fallback: T[]) => {
      const selected = (rows || []).flatMap((row) => typeof row.item === 'object' && row.item ? [row.item] : [])
      return selected.length ? selected : fallback
    }
    const events = ordered(page.events, eventResult.docs).map((event) => ({
      id: event.slug, year: event.year as '2026', title: event.title, partner: event.partner || '',
      kicker: '', summary: '',
      cover: media(event.coverImage as MediaValue)?.src || '',
      gallery: (event.gallery || []).flatMap((row) => {
        const item = media(row.image as MediaValue)
        return item ? [item.src] : []
      }),
    }))
    const publications = ordered(page.publications, pressResult.docs).map((publication) => {
      const original = pressPublications.find((item) => item.slug === publication.slug)
      const pages = (publication.gallery || []).flatMap((value) => {
        const item = media(value as MediaValue)
        return item ? [item.src] : []
      })
      const previewSlug = publication.previewSlug
        || (original && 'previewSlug' in original ? original.previewSlug : publication.slug)
      const scrollDuration = publication.scrollDuration
        || (original && 'scrollDuration' in original ? original.scrollDuration : undefined)
      const pdf = media(publication.pdf as MediaValue)
      return {
        slug: publication.slug, previewSlug, title: publication.title, edition: publication.edition,
        size: publication.fileSize || formatFileSize(pdf?.filesize), pageCount: pages.length || publication.pageCount || 1,
        pages,
        pdf: pdf?.src || '',
        ...(scrollDuration ? { scrollDuration } : {}),
      }
    })
    return events.length || publications.length ? { events, publications } : null
  } catch { return null }
})

export const getCMSAwardOrder = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const payload = await payloadClient()
    const [result, page] = await Promise.all([
      payload.find({ collection: 'awards', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, overrideAccess: false }),
      payload.findGlobal({ slug: 'awards-page', depth: 1, overrideAccess: false }),
    ])
    const selected = (page.awards || []).flatMap((row) => typeof row.item === 'object' ? [row.item] : [])
    const docs = selected.length ? selected : result.docs
    return docs.length ? docs.map((award) => award.name) : null
  } catch { return null }
})
