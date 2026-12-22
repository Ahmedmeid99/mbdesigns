import { createFileRoute, Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from '../components/Icon'
import { Container } from '../components/Container'
import { SectionHeading } from '../components/SectionHeading'
import { LocationsMap } from '../components/LocationsMap'
import { HomeNetwork } from '../components/HomeNetwork'
import { getCMSHome } from '../functions/cms-content'
import { resolveHomeHeroAsset } from '../home-hero-media'

export const Route = createFileRoute('/')({
  loader: () => getCMSHome(),
  staleTime: 0,
  head: ({ loaderData }) => ({
    meta: [
      { title: 'MB Designs | Architecture & Interior Design' },
      {
        name: 'description',
        content: 'MB Designs creates enduring architecture and interior environments across residential, corporate, retail and hospitality sectors.',
      },
    ],
    links: [{ rel: 'preload', as: 'image', href: resolveHomeHeroAsset('poster', loaderData?.hero.poster) }],
  }),
  component: HomePage,
})

const sectors = [
  { name: 'ARCHITECTURE', copy: 'ENDURING BUILDINGS SHAPED BY CONTEXT, CLIMATE AND HUMAN EXPERIENCE.' },
  { name: 'CORPORATE', copy: 'HIGH-PERFORMING WORKPLACES THAT SUPPORT CULTURE, FOCUS AND COLLABORATION.' },
  { name: 'RESIDENTIAL', copy: 'PERSONAL, REFINED HOMES DESIGNED AROUND THE RHYTHMS OF DAILY LIFE.' },
  { name: 'FOOD & BEVERAGE', copy: 'MEMORABLE DINING ENVIRONMENTS WHERE BRAND, ATMOSPHERE AND OPERATIONS ALIGN.' },
  { name: 'RETAIL & COMMERCIAL', copy: 'CLEAR, DISTINCTIVE CUSTOMER JOURNEYS THAT STRENGTHEN BRAND IDENTITY.' },
  { name: 'HOSPITALITY', copy: 'CALM, WELCOMING DESTINATIONS DESIGNED AROUND COMFORT AND THE GUEST EXPERIENCE.' },
] as const

// 49 unique logo crops from the reference site's “Our Valued Partners” section.
// Sector order follows the portfolio story: hospitality, residential, retail/commercial, then dining.
export const partnerOrder = [
  // Hospitality
  ['partner-29', 'Courtyard by Marriott'],
  ['partner-27', 'ALL - Accor Live Limitless'],
  ['partner-28', 'Novotel Hotels & Resorts'],
  // Residential / Real Estate Developers
  ['partner-01', 'Mountain View'],
  ['partner-04', 'Palm Hills Developments'],
  ['partner-03', 'SODIC'],
  ['partner-05', 'Al Jazi Developments'],
  ['partner-02', 'Starlight Developments'],
  ['partner-06', 'Al Ahly Sabbour Developments'],
  // Retail & Commercial
  ['partner-26', 'EGO Your Fashion Destination'],
  ['partner-13', 'Twinset Milano'],
  ['partner-12', 'Pinko'],
  ['partner-11', 'd store'],
  ['partner-08', "Ravin'"],
  ['partner-23', 'Hugo Boss'],
  ['partner-16', 'Emporio Armani'],
  ['partner-09', 'Armani Exchange'],
  ['partner-07', 'Billionaire'],
  ['partner-10', 'DSquared2'],
  ['partner-25', 'Elisabetta Franchi'],
  ['partner-24', 'Subaru'],
  ['partner-18', 'Asfour Crystal'],
  ['partner-15', 'BeFit 360'],
  ['partner-14', 'The Science Gym'],
  ['partner-20', 'Fourteen'],
  ['partner-21', 'Shoeroom'],
  ['partner-17', 'Golden N'],
  ['partner-22', 'Samir & Aly'],
  ['partner-19', 'The Grocer'],
  // Destination F&B & Dining
  ['partner-32', "Casper & Gambini's"],
  ['partner-47', 'Crimson Bar and Grill'],
  ['partner-48', 'Nüwa'],
  ['partner-35', "Carlo's"],
  ['partner-34', 'One Oak'],
  ['partner-30', "Ted's"],
  ['partner-33', 'Fuego Sushi'],
  ['partner-31', 'Garnell'],
  ['partner-36', 'Tamara Elna'],
  ['partner-41', 'Beit Wared'],
  ['partner-46', 'Nişantaşı'],
  ['partner-45', 'Ozel'],
  ['partner-40', 'Abou Shakra'],
  ['partner-38', 'El Dahan'],
  ['partner-37', 'Coppermelt'],
  ['partner-43', 'Tortina'],
  ['partner-39', 'Cake Cafe'],
  ['partner-44', 'The Four Fat Ladies'],
  ['partner-42', 'Oh Betty!'],
  ['partner-49', 'Mince'],
] as const

const clientLogos = partnerOrder.map(([id, name]) => [
  `our-valued-partners-normalized/${id}`,
  name,
] as const)

// Keep each marquee row contiguous so the visible order matches partnerOrder.
// Splitting by odd/even indices would mix hospitality, residential and retail.
const clientLogoRowBreak = Math.ceil(clientLogos.length / 2)
const clientLogoRows = [
  clientLogos.slice(0, clientLogoRowBreak),
  clientLogos.slice(clientLogoRowBreak),
]

export const services = [
  {
    name: 'ARCHITECTURE',
    scope: ['Pre-Design Concept', 'Schematic Design', '3D Modelling', 'Design Development', 'Construction Documentation'],
  },
  {
    name: 'SOFT & HARD LANDSCAPING',
    scope: ['Conceptual Design', 'Schematic Design', '3D Modelling', 'Design Development', 'Construction Documentation'],
  },
  {
    name: 'INTERIOR DESIGN SERVICES',
    scope: ['Conceptual Design', 'Schematic Design', '3D Modelling', 'Design Development', 'Tender Documentation', 'FF&E'],
  },
  {
    name: 'COST MANAGEMENT',
    scope: ['Research Local Materials & Rates', 'Baseline Cost Establishment', 'BOQ & Value Engineering', 'Final Bid Analysis'],
  },
  {
    name: 'PROJECT MANAGEMENT',
    scope: ['Project Planning & Coordination', 'Compliance with Design', 'Variation Management', 'Oversee the Procurement of Site Materials', 'Ensure Quality, Cost-Effectiveness & Timely Delivery', 'Budget & Schedule Management'],
  },
  {
    name: 'SITE SUPERVISION',
    scope: ['Site Inspection & Monitoring', 'Coordination of On-Site Deliverables with Stakeholders', 'Coordination with Contractors', 'Coordination Between Different Disciplines', 'Oversee Site Progress', 'Quality Assurance', 'Periodic Reports with Risks & Mitigation'],
  },
] as const

const defaultHomeHero = {
  eyebrow: '',
  titleLineOne: 'ARCHITECTURE &',
  titleLineTwo: 'INTERIOR DESIGN',
  titleLineThree: 'THAT',
  titleEmphasis: 'INSPIRES',
  lead: 'Award-winning environments shaped by context, precision and more than three decades of design practice.',
  primaryLabel: 'EXPLORE PROJECTS',
  primaryURL: '/projects',
  secondaryLabel: 'OUR SERVICES',
  secondaryURL: '/#services',
}

function HomePage() {
  const cms = Route.useLoaderData()
  const hero = {
    eyebrow: cms?.hero.eyebrow || defaultHomeHero.eyebrow,
    titleLineOne: cms?.hero.titleLineOne || defaultHomeHero.titleLineOne,
    titleLineTwo: cms?.hero.titleLineTwo || defaultHomeHero.titleLineTwo,
    titleLineThree: cms?.hero.titleLineThree || defaultHomeHero.titleLineThree,
    titleEmphasis: cms?.hero.titleEmphasis || defaultHomeHero.titleEmphasis,
    lead: cms?.hero.lead || defaultHomeHero.lead,
    primaryLabel: cms?.hero.primaryLabel || defaultHomeHero.primaryLabel,
    primaryURL: cms?.hero.primaryURL || defaultHomeHero.primaryURL,
    secondaryLabel: !cms?.hero.secondaryLabel || cms.hero.secondaryLabel === 'MEET THE STUDIO'
      ? defaultHomeHero.secondaryLabel
      : cms.hero.secondaryLabel,
    secondaryURL: !cms?.hero.secondaryURL || cms.hero.secondaryURL === '/team'
      ? defaultHomeHero.secondaryURL
      : cms.hero.secondaryURL,
    desktopVideo: resolveHomeHeroAsset('desktopVideo', cms?.hero.desktopVideo),
    mobileVideo: resolveHomeHeroAsset('mobileVideo', cms?.hero.mobileVideo),
    poster: resolveHomeHeroAsset('poster', cms?.hero.poster),
  }
  const pageServices = cms?.services ?? services
  const cmsLogos = cms?.partners.map((partner) => [partner.image, partner.name] as const)
  const pageClientLogoRows = cmsLogos?.length
    ? [cmsLogos.slice(0, Math.ceil(cmsLogos.length / 2)), cmsLogos.slice(Math.ceil(cmsLogos.length / 2))]
    : clientLogoRows
  const [ready, setReady] = useState(false)
  const [activeSector, setActiveSector] = useState(0)
  const [activeService, setActiveService] = useState<number | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tabs = pageRef.current?.querySelector<HTMLElement>('.home-sector-tabs')
    if (!tabs) return
    let disposed = false
    const measure = () => {
      if (disposed) return
      const descriptions = tabs.querySelectorAll<HTMLElement>('.home-sector-tab-copy > span')
      const height = Math.max(...Array.from(descriptions, item => item.scrollHeight))
      tabs.style.setProperty('--sector-copy-height', `${height}px`)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(tabs)
    void document.fonts.ready.then(measure)
    measure()
    return () => { disposed = true; observer.disconnect() }
  }, [])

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
    <div ref={pageRef} className={ready ? 'site home-site is-ready' : 'site home-site'}>
      <main>
        <Container as="section" id="top" className="home-hero" fluid aria-labelledby="home-hero-title">
          <video
            className="home-hero-media"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={hero.poster}
            aria-label="MB Designs architectural project film"
          >
            <source src={hero.mobileVideo} type="video/mp4" media="(max-width: 767px)" />
            <source src={hero.desktopVideo} type="video/mp4" />
          </video>
          <div className="home-hero-shade" />
          <div className="home-hero-content">
            {hero.eyebrow && <p className="home-hero-eyebrow">{hero.eyebrow}</p>}
            <h1 id="home-hero-title" className="display-title">
              {hero.titleLineOne}<br /> {hero.titleLineTwo}<br /> {hero.titleLineThree} <em>{hero.titleEmphasis}</em>
            </h1>
            <p className="home-hero-lead">{hero.lead}</p>
            <div className="home-hero-actions">
              <Link className="home-action home-action--solid" to={hero.primaryURL as '/projects'}>
                <span>{hero.primaryLabel}</span>
                <ArrowIcon />
              </Link>
              <Link className="home-action home-action--ghost" to={hero.secondaryURL as '/team'}>
                <span>{hero.secondaryLabel}</span>
                <ArrowIcon />
              </Link>
            </div>
          </div>
          <div className="home-hero-foot">
            <span>OVER THREE DECADES</span>
            <a href="#selected-work">SCROLL TO DISCOVER <ArrowIcon direction="down" /></a>
          </div>
        </Container>

        <Container as="section" id="selected-work" className="home-work" fluid aria-labelledby="home-work-title">
          <Container className="section-pad">
            <div className="home-work-heading">
              <SectionHeading
                id="home-work-title"
                eyebrow="01 / SELECTED WORK"
                title={<>PLACES WITH <em>PRESENCE</em></>}
                description="A cross-section of architecture and interiors designed for living, working, gathering and belonging."
                align="start"
              />
              <div className="home-work-actions">
                <Link className="home-text-link" to="/projects">
                  <span>VIEW ALL PROJECTS</span>
                  <ArrowIcon />
                </Link>
              </div>
            </div>
            <Link className="home-project-feature" to="/projects" data-sector="architecture" data-reveal aria-label="Explore all MB Designs projects">
              <img
                src="/assets/images/home-work-architecture.webp"
                alt="Contemporary architecture with layered stone volumes and glazed façades"
                width="1536"
                height="1024"
                loading="lazy"
                decoding="async"
              />
              <span className="home-project-feature__shade" />
              <span className="home-project-feature__caption">
                <small className="home-project-feature__discipline">ARCHITECTURE · INTERIORS</small>
                <strong>EXPLORE THE PORTFOLIO</strong>
                <small className="home-project-feature__markets">CAIRO · DUBAI</small>
                <ArrowIcon />
              </span>
            </Link>
          </Container>
        </Container>

        <Container as="section" id="studio" className="home-studio section-pad" aria-labelledby="home-studio-title">
          <div className="home-studio-heading">
            <SectionHeading
              id="home-studio-title"
              eyebrow="02 / THE STUDIO"
              title={<>DESIGN WITH PURPOSE.<br />DELIVERED WITH <em>PRECISION.</em></>}
              description="We unite architecture, interiors and delivery under one practice—creating places that feel distinctive, function beautifully and last."
              align="start"
            />
            <Link className="home-text-link" to="/about">
              <span>ABOUT MB DESIGNS</span>
              <ArrowIcon />
            </Link>
          </div>
          <div className="home-studio-visual" data-sector="residential" data-reveal>
            <img
              src="/assets/images/home-studio-residential-empty.webp"
              alt="Residential living room with warm timber, sculptural furnishings and natural light"
              width="1674"
              height="939"
              loading="eager"
              decoding="async"
            />
          </div>
          <dl className="home-studio-facts" data-reveal>
            <div><dt>30+</dt><dd>YEARS OF DESIGN PRACTICE</dd></div>
            <div><dt>02</dt><dd>STUDIOS · CAIRO + DUBAI</dd></div>
            <div><dt>06</dt><dd>INTEGRATED DISCIPLINES</dd></div>
          </dl>
        </Container>

        <Container as="section" className="home-practice" fluid aria-labelledby="home-practice-title">
          <div className="home-practice-media" data-sector="retail-and-commercial">
            <img src="/assets/images/home-sectors-retail-commercial.webp" alt="Landscaped retail and commercial destination with active dining terraces and visitors" width="1600" height="900" loading="lazy" decoding="async" />
            <div />
            <p>FROM FIRST LINE<br />TO FINAL DETAIL.</p>
          </div>
          <div className="home-practice-copy section-pad">
            <SectionHeading
              id="home-practice-title"
              eyebrow="03 / OUR SECTORS"
              title={<>DESIGN ACROSS <em>SCALES</em></>}
              description="Select a sector to explore how our integrated approach responds to different people, places and ambitions."
              align="start"
            />
            <div className="home-sector-explorer">
              <div className="home-sector-tabs" role="tablist" aria-label="Design sectors">
                {sectors.map((sector, index) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSector === index}
                    onMouseEnter={() => setActiveSector(index)}
                    onFocus={() => setActiveSector(index)}
                    onClick={() => setActiveSector(index)}
                    style={{ '--delay': `${index * 55}ms` } as CSSProperties}
                    key={sector.name}
                    data-reveal
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span className="home-sector-tab-content">
                      <strong>{sector.name}</strong>
                      <span className="home-sector-tab-copy" aria-hidden={activeSector !== index}>
                        <span>{sector.copy}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Container>

        <Container as="section" className="home-recognition section-pad" aria-labelledby="home-recognition-title">
          <div className="home-recognition-image" data-sector="hospitality" data-reveal>
            <img
              src="/assets/images/home-recognition-hospitality-resort.webp"
              alt="Contemporary hospitality resort with a landscaped pool terrace and guest lounges"
              width="1676"
              height="939"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="home-recognition-copy">
            <SectionHeading
              id="home-recognition-title"
              eyebrow="04 / RECOGNITION"
              title={<>RECOGNIZED <em>INTERNATIONALLY</em></>}
              description="Awarded for residential, leisure and studio excellence—while remaining focused on the people and purpose behind every project."
              align="start"
            />
            <div className="home-award-summary" data-reveal>
              <div>
                <span>2020–2021</span>
                <strong>ARABIAN-AFRICAN<br />PROPERTY AWARDS</strong>
              </div>
              <div>
                <span>2021–2022</span>
                <strong>LUXURY LIFESTYLE<br />AWARDS</strong>
              </div>
            </div>
            <Link className="home-text-link" to="/awards">
              <span>EXPLORE OUR AWARDS</span>
              <ArrowIcon />
            </Link>
          </div>
        </Container>
        <HomeNetwork />
        <Container as="section" id="selected-clients" className="home-clients" fluid aria-labelledby="home-clients-title">
          <Container className="home-clients-heading section-pad">
            <SectionHeading
              id="home-clients-title"
              eyebrow="06 / SELECTED CLIENTS"
              title={<>DESIGNING FOR LEADING <em>BRANDS</em></>}
              description="Long-term collaborations across real estate, hospitality, retail and commercial development."
              align="start"
            />
          </Container>
          <div className="home-client-marquees" data-reveal>
            {pageClientLogoRows.map((logos, rowIndex) => (
              <div
                className={`home-client-marquee${rowIndex === 1 ? ' is-reverse' : ''}`}
                tabIndex={0}
                aria-label={`Selected client logos row ${rowIndex + 1}`}
                key={rowIndex}
              >
                <div className="home-client-track">
                  {[0, 1].map((sequenceIndex) => (
                    <div className="home-client-sequence" aria-hidden={sequenceIndex === 1 ? true : undefined} key={sequenceIndex}>
                      {logos.map(([id, alt]) => (
                        <div className="home-client-logo" data-logo={id} key={`${rowIndex}-${sequenceIndex}-${id}`}>
                          <img
                            src={id.startsWith('/') ? id : `/assets/partners/${id}.webp`}
                            alt={sequenceIndex === 0 ? alt : ''}
                            width="180"
                            height="86"
                            loading="eager"
                            decoding="async"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Container>

        <Container as="section" id="services" className="home-services section-pad" aria-labelledby="home-services-title">
          <SectionHeading
            id="home-services-title"
            eyebrow="07 / OUR SERVICES"
            title={<>FROM VISION TO <em>DELIVERY</em></>}
            description="Six integrated services bring design intent, technical rigor, cost control and on-site delivery into one coordinated practice."
            align="start"
          />
          <figure className="home-services-visual" data-reveal>
            <img
              src="/assets/images/home-services-retail-commercial.webp"
              alt="Contemporary retail and commercial destination with active dining terraces and pedestrian spaces"
              width="1920"
              height="804"
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="home-services-grid">
            {pageServices.map((service, index) => (
              <article
                className={activeService === index ? 'home-service is-active' : 'home-service'}
                key={service.name}
                onMouseEnter={() => setActiveService(index)}
                onMouseLeave={() => setActiveService(null)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveService(null)
                }}
              >
                <button
                  className="home-service-trigger"
                  type="button"
                  aria-expanded={activeService === index}
                  aria-controls={`home-service-details-${index}`}
                  onFocus={() => setActiveService(index)}
                  onClick={() => setActiveService(index)}
                >
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{service.name}</h3>
                  <span className="home-service-indicator" aria-hidden="true" />
                </button>
                <div
                  className="home-service-details"
                  id={`home-service-details-${index}`}
                  aria-hidden={activeService !== index}
                >
                  <p>SCOPE OF SERVICES</p>
                  <ul>
                    {service.scope.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </Container>

        <LocationsMap />
      </main>
    </div>
  )
}
