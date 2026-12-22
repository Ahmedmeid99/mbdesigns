import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Container } from '../components/Container'
import { PageHeroCopy } from '../components/PageHeroCopy'
import { SectionHeading } from '../components/SectionHeading'
import { projectCategories } from '../portfolio-data'
import { getCMSProjects } from '../functions/cms-content'

export const Route = createFileRoute('/projects/')({
  loader: () => getCMSProjects(),
  staleTime: 0,
  head: () => ({
    meta: [
      { title: 'Projects | MB Designs' },
      { name: 'description', content: 'Explore MB Designs architecture and interior design projects.' },
    ],
    links: [{ rel: 'preload', as: 'image', href: '/assets/images/projects-hero.webp' }],
  }),
  component: ProjectsPage,
})

function ProjectsPage() {
  const categories = [...(Route.useLoaderData() ?? projectCategories)]
  const retailIndex = categories.findIndex(({ slug }) => slug === 'retail-and-commercial')
  const residentialIndex = categories.findIndex(({ slug }) => slug === 'residential')
  if (retailIndex >= 0 && retailIndex < residentialIndex) {
    const retail = categories[retailIndex]
    categories[retailIndex] = categories[residentialIndex]
    categories[residentialIndex] = retail
  }

  const [ready, setReady] = useState(false)
  const [pressedCategory, setPressedCategory] = useState<string | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 80)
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
  }, [])

  return (
    <div ref={pageRef} className={ready ? 'projects-site is-ready' : 'projects-site'}>
      <main>
        <Container as="section" id="top" className="projects-hero site-page-hero" fluid aria-labelledby="projects-hero-title">
          <img src="/assets/images/projects-hero.webp" alt="Contemporary MB Designs development at sunset" width="1920" height="1116" fetchPriority="high" />
          <div className="projects-hero-shade" />
          <Container className="projects-hero-inner site-page-hero__inner">
            <PageHeroCopy
              id="projects-hero-title"
              className="projects-hero-copy"
              eyebrowClassName="projects-hero-eyebrow"
              leadClassName="projects-hero-lead"
              eyebrow="SELECTED WORK / SIX DISCIPLINES"
              title={<>WE PURSUE<br />EXCELLENCE IN<br /><em>EVERY DETAIL</em></>}
              lead="Architecture and interiors shaped by context, precision and the people who use them."
            />
            <div className="projects-hero-foot">
              <span>CAIRO / DUBAI</span>
              <a href="#project-categories">EXPLORE CATEGORIES</a>
            </div>
          </Container>
        </Container>

        <Container as="section" id="project-categories" className="projects-index" aria-labelledby="projects-index-title">
          <SectionHeading
            id="projects-index-title"
            eyebrow="PORTFOLIO"
            title={<>OUR<br />PROJECTS</>}
            description="EXPLORE OUR ARCHITECTURE AND INTERIOR PROJECTS."
            align="start"
          />
          <div className="projects-category-grid">
            {categories.map((category, index) => {
              const monochromeImage = category.slug === 'hospitality' || category.slug === 'residential'
                ? `/assets/images/sectors/sector-${category.slug}-bw.webp`
                : null
              return (
                <Link
                className="project-category"
                to="/projects/$category"
                params={{ category: category.slug }}
                key={category.slug}
                data-category={category.slug}
                data-touch-pressed={pressedCategory === category.slug ? 'true' : undefined}
                data-reveal
                onPointerDown={(event) => {
                  if (event.isPrimary && (event.pointerType === 'touch' || event.pointerType === 'pen')) {
                    setPressedCategory(category.slug)
                  }
                }}
                onPointerUp={() => setPressedCategory(null)}
                onPointerCancel={() => setPressedCategory(null)}
                onPointerLeave={() => setPressedCategory(null)}
                aria-label={`Explore ${category.name}, ${category.detail.projects.length} projects`}
                style={{ '--delay': `${(index % 3) * 70}ms` } as React.CSSProperties}
              >
                <div className={`project-category-image${monochromeImage ? ' project-category-image--dual' : ''}`}>
                  <img
                    className="project-category-image__mono"
                    src={monochromeImage || category.image}
                    alt={`${category.name} projects`}
                    width="1360"
                    height="832"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  {monochromeImage ? (
                    <img
                      className="project-category-image__color"
                      src={category.image}
                      alt=""
                      width="1360"
                      height="832"
                      loading="lazy"
                      decoding="async"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <div className="project-category-meta">
                  <h3>{category.name}</h3>
                </div>
                </Link>
              )
            })}
          </div>
        </Container>
      </main>
    </div>
  )
}
