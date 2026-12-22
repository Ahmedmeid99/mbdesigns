import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Container } from '../components/Container'
import { EditorialTitle, PageHeroCopy } from '../components/PageHeroCopy'
import { getCategory, getCategoryProjects } from '../portfolio-data'
import { getProjectDetail } from '../project-details.generated'
import { getCMSProject, getCMSProjects } from '../functions/cms-content'

export const Route = createFileRoute('/projects/$category/$project')({
  loader: ({ params }) => Promise.all([
    getCMSProject({ data: { slug: params.project } }),
    getCMSProjects(),
  ]),
  staleTime: 0,
  head: ({ params }) => {
    const detail = getProjectDetail(params.project)
    return {
      meta: [
        { title: `${detail?.title ?? 'Project'} | MB Designs` },
        { name: 'description', content: `${detail?.title ?? 'Project'} by MB Designs.` },
      ],
      links: detail ? [{ rel: 'preload', as: 'image', href: projectHeroImage(detail).src }] : [],
    }
  },
  component: SingleProjectPage,
})

function SingleProjectPage() {
  const { category: categorySlug, project: projectSlug } = Route.useParams()
  const [cmsDetail, cmsCategories] = Route.useLoaderData()
  const category = cmsCategories?.find((item) => item.slug === categorySlug) ?? getCategory(categorySlug)
  const categoryProjects = category.detail.projects
  const relatedProjects = categoryProjects.filter((project) => project.slug !== projectSlug)
  const detail = cmsDetail ?? getProjectDetail(projectSlug)
  const cover = categoryProjects.find((project) => project.slug === projectSlug)
  const [ready, setReady] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setReady(false)
    const timer = window.setTimeout(() => setReady(true), 60)
    const root = pageRef.current
    if (!root) return () => window.clearTimeout(timer)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 })
    root.querySelectorAll('[data-reveal]').forEach((item) => observer.observe(item))
    return () => { window.clearTimeout(timer); observer.disconnect() }
  }, [projectSlug])

  if (!detail || detail.category !== categorySlug || !cover) {
    return (
      <div className="single-project-site">
        <Container as="main" className="single-project-missing">
          <h1>PROJECT NOT FOUND</h1>
          <Link to="/projects/$category" params={{ category: categorySlug }}>BACK TO PROJECTS</Link>
        </Container>
      </div>
    )
  }

  const hero = projectHeroImage(detail)

  return (
    <div ref={pageRef} className={ready ? 'single-project-site is-ready' : 'single-project-site'}>
      <Container as="section" id="top" className="single-project-hero site-page-hero" fluid aria-labelledby="single-project-title">
        <img src={hero.src} alt={`${detail.title} project`} width={hero.width} height={hero.height} fetchPriority="high" />
        <div className="single-project-hero-shade" />
        <Container className="single-project-hero-inner site-page-hero__inner">
          <PageHeroCopy
            id="single-project-title"
            className="single-project-hero-copy"
            eyebrowClassName="single-project-hero-eyebrow"
            titleClassName={detail.title.length > 18 ? 'is-long' : ''}
            leadClassName="single-project-hero-location single-project-hero-facts"
            eyebrow={<>PROJECT / {category.name}</>}
            title={<EditorialTitle lines={[detail.title]} />}
            lead={<>
              <span className="single-project-facts-label">Location: </span><span className="single-project-facts-value">{detail.location.replace(/[.,\s]+$/, '')}</span>{', '}
              <span className="single-project-facts-label">Space: </span><span className="single-project-facts-value">{'space' in detail && detail.space ? detail.space : 'Project specific'}</span>{', '}
              <span className="single-project-facts-label">Scope of work: </span><span className="single-project-facts-value">{'scopeOfWork' in detail && detail.scopeOfWork ? detail.scopeOfWork : scopeForCategory(categorySlug)}</span>
            </>}
          />
          <div className="single-project-hero-foot">
            <Link to="/projects/$category" params={{ category: categorySlug }}>BACK TO {category.name}</Link>
            <a href="#project-gallery">SCROLL TO VIEW PROJECT</a>
          </div>
        </Container>
      </Container>

      <Container as="main" className="single-project-main">
        <div id="project-gallery" className="single-project-layout">
          <aside className="single-project-rail" aria-label={`${category.name} projects`}>
            <div className="single-project-thumbs">
              {relatedProjects.map((project) => (
                <Link
                  to="/projects/$category/$project"
                  params={{ category: project.routeCategory ?? categorySlug, project: project.slug }}
                  key={project.slug}
                  aria-label={`View ${project.name}`}
                >
                  <img src={project.image} alt="" width="360" height="224" loading="lazy" decoding="async" />
                  <span>{project.name}</span>
                </Link>
              ))}
            </div>
            <Link className="single-project-back" to="/projects/$category" params={{ category: categorySlug }}>Back To Projects</Link>
          </aside>

          <Container as="section" className="single-project-visuals" aria-label={`${detail.title} gallery`}>
            <div className="single-project-gallery">
              <figure className="single-project-cover" data-reveal key={cover.image}>
                <img src={cover.image} alt={`${detail.title} project cover`} loading="eager" decoding="async" />
              </figure>
              {detail.gallery.filter((image) => image.src !== cover.image).map((image, index) => (
                <figure data-reveal key={`${image.src}-${index}`}>
                  <img src={image.src} alt={`${detail.title} project view ${index + 1}`} width={image.width} height={image.height} loading={index < 2 ? 'eager' : 'lazy'} decoding="async" />
                </figure>
              ))}
            </div>
          </Container>
        </div>
      </Container>

    </div>
  )
}


function scopeForCategory(category: string) {
  if (category === 'architecture') return 'ARCHITECTURE & DESIGN DEVELOPMENT'
  if (category === 'food-and-beverage') return 'INTERIOR DESIGN & F&B EXPERIENCE'
  if (category === 'corporate') return 'WORKPLACE INTERIOR DESIGN'
  if (category === 'residential') return 'RESIDENTIAL INTERIOR DESIGN'
  if (category === 'hospitality') return 'HOSPITALITY INTERIOR DESIGN'
  return 'INTERIOR DESIGN & PROJECT DELIVERY'
}

function projectHeroImage(detail: { gallery: readonly { src: string; width: number; height: number }[] }) {
  return detail.gallery.find(image => image.width / image.height >= 1.3) ?? detail.gallery[0]
}
