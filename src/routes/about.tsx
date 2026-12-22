import { createFileRoute, Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from '../components/Icon'
import { Container } from '../components/Container'
import { EditorialTitle, PageHeroCopy } from '../components/PageHeroCopy'
import { SectionHeading } from '../components/SectionHeading'
import { getCMSAbout } from '../functions/cms-content'

export const Route = createFileRoute('/about')({
  loader: () => getCMSAbout(),
  head: () => ({
    meta: [
      { title: 'About | MB Designs' },
      {
        name: 'description',
        content: 'Discover the story, philosophy and vision behind MB Designs, founded in 1995 by Mohamed Badr.',
      },
    ],
    links: [{ rel: 'preload', as: 'image', href: '/assets/images/about-founder-wide.webp' }],
  }),
  component: AboutPage,
})

const defaultAbout = {
  heroEyebrow: 'MB DESIGNS · ESTABLISHED 1995',
  heroTitleLineOne: 'A PRACTICE BUILT',
  heroTitleLineTwo: 'ON VISION.',
  heroLead: 'Led by founder Mohamed Badr, MB Designs brings creativity, technical knowledge and human experience together to shape purposeful, enduring spaces.',
  founderImage: { src: '/assets/images/about-founder-wide.webp', width: 1672, height: 941, alt: 'Mohamed Badr, founder of MB Designs' },
  founderMobileImage: { src: '/assets/images/about-founder.webp', width: 900, height: 1125, alt: 'Mohamed Badr, founder of MB Designs' },
  founderName: 'MOHAMED BADR',
  founderRole: 'FOUNDER & CHIEF DESIGNER',
  storyEyebrow: '01 / OUR STORY',
  storyTitleLineOne: 'THREE DECADES',
  storyTitleLineTwo: 'OF DESIGN',
  storyTitleEmphasis: 'EVOLUTION',
  storyDescription: 'A multidisciplinary practice built through collaboration, precision and a commitment to architectural excellence.',
  storyImage: { src: '/assets/images/about-story-corporate-people.webp', width: 1669, height: 942, alt: 'People working and arriving at a contemporary corporate building' },
  storyParagraphOne: 'Founded in 1995, MB Designs has grown into a multidisciplinary studio delivering architecture and interior solutions across corporate, hospitality, retail and residential sectors.',
  storyParagraphTwo: 'Each project is guided by collaboration, creative clarity and technical rigor. Today, the practice continues to build on that legacy by designing spaces that enrich how people live, work and connect.',
  philosophyEyebrow: '02 / OUR PHILOSOPHY',
  philosophyTitle: 'DESIGN BEYOND',
  philosophyTitleEmphasis: 'AESTHETICS.',
  philosophyDescription: 'Exceptional spaces should inspire, function effortlessly and express the identity of the people and organizations they serve.',
  philosophyImage: { src: '/assets/images/about-philosophy-hospitality-resort-v2.webp', width: 1675, height: 939, alt: 'Contemporary hospitality resort entrance with landscaped gardens and arriving guests' },
  principles: [
    { number: '01', name: 'PURPOSE', copy: 'Every decision begins with how a space should serve the people who use it.' },
    { number: '02', name: 'FUNCTION', copy: 'Planning, movement and material choices work together to make every environment effortless.' },
    { number: '03', name: 'CRAFT', copy: 'Technical precision and close attention to detail turn a strong idea into a lasting place.' },
    { number: '04', name: 'LONGEVITY', copy: 'We pursue a timeless character that remains relevant beyond trends and first impressions.' },
  ],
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
}

function AboutPage() {
  const cms = Route.useLoaderData()
  const content = {
    ...defaultAbout,
    ...(cms || {}),
    founderImage: cms?.founderImage?.src ? cms.founderImage : defaultAbout.founderImage,
    founderMobileImage: cms?.founderMobileImage?.src ? cms.founderMobileImage : defaultAbout.founderMobileImage,
    storyImage: cms?.storyImage?.src ? cms.storyImage : defaultAbout.storyImage,
    philosophyImage: cms?.philosophyImage?.src ? cms.philosophyImage : defaultAbout.philosophyImage,
    principles: cms?.principles?.length ? cms.principles : defaultAbout.principles,
  }
  const [ready, setReady] = useState(false)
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
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })

    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((item) => observer.observe(item))

    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={pageRef} className={ready ? 'about-site about-v2 is-ready' : 'about-site about-v2'}>
      <main>
        <Container as="section" id="top" className="about-v2-hero site-page-hero" fluid aria-labelledby="about-v2-hero-title">
          <PageHeroCopy
            id="about-v2-hero-title"
            className="about-v2-hero-copy"
            eyebrowClassName="about-v2-eyebrow"
            leadClassName="about-v2-hero-lead"
            eyebrow={content.heroEyebrow}
            title={<EditorialTitle lines={[content.heroTitleLineOne, content.heroTitleLineTwo]} />}
            lead={content.heroLead}
          />
          <figure className="about-v2-founder">
            <picture>
              <source media="(max-width: 720px)" srcSet={content.founderMobileImage.src} />
              <img
                src={content.founderImage.src}
                alt={content.founderImage.alt}
                width={content.founderImage.width}
                height={content.founderImage.height}
                fetchPriority="high"
              />
            </picture>
            <figcaption>
              <span>{content.founderName}</span>
              <span>{content.founderRole}</span>
            </figcaption>
          </figure>
          <a className="about-v2-scroll" href="#story">
            <span>DISCOVER OUR STORY</span>
            <ArrowIcon direction="down" />
          </a>
        </Container>

        <Container as="section" id="story" className="about-v2-story section-pad" aria-labelledby="about-v2-story-title">
          <div className="about-v2-section-heading">
            <SectionHeading
              id="about-v2-story-title"
              eyebrow={content.storyEyebrow}
              title={<>{content.storyTitleLineOne}<br />{content.storyTitleLineTwo}<br /><em>{content.storyTitleEmphasis}</em></>}
              description={content.storyDescription}
              align="start"
            />
          </div>
          <div className="about-v2-story-grid">
            <div className="about-v2-story-image" data-sector="corporate" data-reveal>
              <img
                src={content.storyImage.src}
                alt={content.storyImage.alt}
                width={content.storyImage.width}
                height={content.storyImage.height}
                loading="eager"
                decoding="async"
              />
            </div>
            <div className="about-v2-story-copy" data-reveal>
              <p>{content.storyParagraphOne}</p>
              <p>{content.storyParagraphTwo}</p>
              <Link className="home-text-link" to="/projects">
                <span>EXPLORE OUR WORK</span>
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </Container>

        <Container as="section" className="about-v2-philosophy" fluid aria-labelledby="about-v2-philosophy-title">
          <div className="about-v2-philosophy-image" data-sector="hospitality" data-reveal>
            <img
              src={content.philosophyImage.src}
              alt={content.philosophyImage.alt}
              width={content.philosophyImage.width}
              height={content.philosophyImage.height}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="about-v2-philosophy-copy section-pad">
            <SectionHeading
              id="about-v2-philosophy-title"
              eyebrow={content.philosophyEyebrow}
              title={<>{content.philosophyTitle}<br /><em>{content.philosophyTitleEmphasis}</em></>}
              description={content.philosophyDescription}
              align="start"
            />
            <ol className="about-v2-principles">
              {content.principles.map((principle, index) => (
                <li data-reveal style={{ '--delay': `${index * 60}ms` } as CSSProperties} key={principle.name}>
                  <span>{principle.number}</span>
                  <strong>{principle.name}</strong>
                  <p>{principle.copy}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>

        <Container as="section" className="about-v2-direction section-pad" aria-labelledby="about-v2-direction-title">
          <SectionHeading
            id="about-v2-direction-title"
            eyebrow={content.directionEyebrow}
            title={<>{content.directionTitle} <em>{content.directionTitleEmphasis}</em></>}
            description={content.directionDescription}
            align="start"
          />
          <div className="about-v2-direction-grid">
            <article data-reveal aria-labelledby="about-v2-mission-title">
              <span>{content.missionLabel}</span>
              <h3 id="about-v2-mission-title">{content.missionTitle}</h3>
              <p>{content.missionCopy}</p>
            </article>
            <article data-reveal style={{ '--delay': '90ms' } as CSSProperties} aria-labelledby="about-v2-vision-title">
              <span>{content.visionLabel}</span>
              <h3 id="about-v2-vision-title">{content.visionTitle}</h3>
              <p>{content.visionCopy}</p>
            </article>
          </div>
        </Container>
      </main>
    </div>
  )
}
