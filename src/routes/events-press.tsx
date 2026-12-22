import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Container } from '../components/Container'
import { ArrowIcon } from '../components/Icon'
import { EditorialTitle, PageHeroCopy } from '../components/PageHeroCopy'
import { SectionHeading } from '../components/SectionHeading'
import { pressHoverScroll, pressPublications } from '../press-publications'
import { getCMSEventsPress } from '../functions/cms-content'

type ImageSource = readonly [string, 'jpg' | 'jpeg' | 'png'] | string
type EventYear = '2026' | '2025' | '2023' | '2022' | '2020' | '2019' | '2018'
type HubView = 'events' | 'press'

const eventImage = (id: string) => `/assets/images/events/${id}.webp`
const image = (source: ImageSource) => typeof source === 'string' ? source : eventImage(source[0])

const heroImage = eventImage('beb217_a1ad0c8b264f477b9b0456fc974ad4bf')
const pressHero = '/assets/images/events/press-feature-clean.webp'

const design2026 = [
  ['beb217_ff8f9ee68ec94188b960eb61b12c037f', 'png'], ['beb217_f5fd7dc5fee7480da3819221a205fc91', 'png'],
  ['beb217_e587f26ac9f146f1abd46afb67e2cfc6', 'png'], ['beb217_a902d177a05649498c9b65f3e599e31a', 'png'],
  ['beb217_e2dea30d141141159c9bc6c3d19ba98e', 'png'], ['beb217_0ffe92c1206648e882194391f2b42dcf', 'png'],
  ['beb217_fe56de7ceaa14bb1b294cd9186757140', 'png'], ['beb217_397eeb69429d4bce96fff700597bdf0c', 'png'],
] as const satisfies readonly ImageSource[]
const reality2026 = [
  ['beb217_b879358db7a34b1299084c09cf0898dc', 'jpg'], ['beb217_85f3e0bdc1284116991f5604e81e97f4', 'jpg'],
  ['beb217_b824a1ec4e23488b89a7169f6412a6cc', 'jpeg'], ['beb217_21fa7c5fc006400ab1a6a3f18be9dca6', 'jpg'],
  ['beb217_74325a5ae54248bfa7e1baa1fef733f1', 'jpg'], ['beb217_57ef02651b30454b8cf74a66029eaa09', 'jpg'],
] as const satisfies readonly ImageSource[]
const innerPeace = [
  ['beb217_b74163c970034fbc9dade9d5dd6d01f2', 'jpeg'], ['beb217_a1ea2c9219c243ceb67917f000e1bcae', 'jpeg'],
  ['beb217_f607e907b1b1473fb89a6ed49d11a022', 'jpg'], ['beb217_8dce4efe9c2e4dd58c5a96678bdc21ab', 'jpg'],
  ['beb217_2cf12b8cc940476b8272bbbec268fefc', 'jpg'], ['beb217_048fee1417664850b12566769dd6c6d8', 'jpg'],
] as const satisfies readonly ImageSource[]
const cda2022 = [
  ['cda-2022-01', 'jpg'], ['cda-2022-02', 'jpg'], ['cda-2022-03', 'jpg'],
  ['cda-2022-04', 'jpg'], ['cda-2022-05', 'jpg'], ['cda-2022-06', 'jpg'],
  ['cda-2022-07', 'jpg'], ['cda-2022-08', 'jpg'], ['cda-2022-09', 'jpg'],
] as const satisfies readonly ImageSource[]
const guc2020 = [
  ['guc-2020-01', 'jpg'], ['guc-2020-02', 'jpg'], ['guc-2020-03', 'jpg'],
  ['guc-2020-04', 'jpg'], ['guc-2020-05', 'jpg'],
] as const satisfies readonly ImageSource[]
const tds2019 = [
  ['tds-2019-01', 'jpg'], ['tds-2019-02', 'jpg'], ['tds-2019-03', 'jpg'],
  ['tds-2019-04', 'jpg'], ['tds-2019-05', 'jpg'], ['tds-2019-06', 'jpg'],
  ['tds-2019-07', 'jpg'], ['tds-2019-08', 'jpg'], ['tds-2019-09', 'jpg'],
  ['tds-2019-10', 'jpg'], ['tds-2019-11', 'jpg'],
] as const satisfies readonly ImageSource[]
const cda2019 = [
  ['cda-2019-01', 'jpg'], ['cda-2019-02', 'jpg'], ['cda-2019-03', 'jpg'], ['cda-2019-04', 'jpg'],
  ['cda-2019-05', 'jpg'], ['cda-2019-06', 'jpg'], ['cda-2019-07', 'jpg'],
] as const satisfies readonly ImageSource[]
const insights2025 = [
  ['beb217_bc1e547ecb9e48e683764c8eb0c4e9b7', 'jpeg'], ['beb217_d980de241ea449719879e8bdcb7a2bfb', 'jpg'],
  ['beb217_29213082016e4396b03cd0f1c79e51c4', 'jpeg'], ['beb217_d1d6f4e990a34e1d9ec21bad66009142', 'jpeg'],
] as const satisfies readonly ImageSource[]
const meuble2019 = [
  ['beb217_59213134a7c94ff2be83fdfac7156ad3', 'jpg'], ['beb217_0c63fd5d88d04f9599caf457eadcd2ec', 'jpeg'],
  ['beb217_194141831f5d4b6aafca8f902afbb577', 'jpg'], ['beb217_b43e0a5afd0e4517bf5184e48b4d759c', 'jpeg'],
  ['beb217_038832842e45439f9488a93d781870c3', 'jpeg'], ['beb217_7ff62c309dbe472cbdb7a317f8b99f1a', 'jpg'],
] as const satisfies readonly ImageSource[]
const meuble2018 = [
  ['beb217_73b7d050bcf342368c7d5eb232917367', 'jpg'], ['beb217_b52d632fc11d440b95e82f435911df6e', 'jpg'],
  ['beb217_bb1a8727df6742c1886cc6398a715cfd', 'jpg'], ['beb217_c402dd330eec4d989d695fc5eb606fee', 'jpg'],
  ['beb217_54d3e89259b247c7aeb9841e3074b540', 'jpg'], ['beb217_55166f4de8654d2c901bebcc1d171414', 'jpg'],
] as const satisfies readonly ImageSource[]
const cda2018 = [
  ['cda-2018-01', 'jpg'], ['cda-2018-02', 'jpg'], ['cda-2018-03', 'jpg'],
  ['cda-2018-04', 'jpg'], ['cda-2018-05', 'jpg'], ['cda-2018-06', 'jpg'],
  ['cda-2018-07', 'jpg'], ['cda-2018-08', 'jpg'], ['cda-2018-09', 'jpg'],
] as const satisfies readonly ImageSource[]
const glc2018 = [
  ['beb217_78ef498d6b034b96a55e23bb2abbdc61', 'jpg'], ['beb217_0ae48e9f3a4945fea007bd4d7321b4cd', 'jpg'],
  ['beb217_efca68caa4fe4f9b930fcb3dd51e1eb7', 'jpg'], ['beb217_7abc4521be2047c296df3d3880b4ce0d', 'jpg'],
  ['beb217_80a5556c4f454684ad7561e03b173acc', 'jpg'], ['beb217_b53eed5e20444b7485daeda30ccfcd21', 'jpg'],
] as const satisfies readonly ImageSource[]

type EventItem = {
  id: string
  year: EventYear
  title: string
  partner: string
  kicker: string
  summary: string
  cover: ImageSource
  gallery: readonly ImageSource[]
}
export const events: readonly EventItem[] = [
  {
    id: 'sense-of-arrival', year: '2026', title: 'A SENSE OF ARRIVAL', partner: 'TDS · MB DESIGNS × MEUBLE EL CHARK',
    kicker: 'HOSPITALITY AS A LIVED EXPERIENCE',
    summary: 'A boutique-hotel journey where rich materiality, refined furniture and architectural simplicity create a memorable feeling of welcome and belonging.',
    cover: reality2026[2], gallery: [...design2026, ...reality2026],
  },
  {
    id: 'creative-insights', year: '2025', title: 'CREATIVE INSIGHTS TALK', partner: 'CDW · MB DESIGNS × D FORM',
    kicker: 'CONVERSATIONS THAT SHAPE DESIGN',
    summary: 'A focused gathering for exchanging ideas, sharing creative practice and opening new conversations around architecture and interior design.',
    cover: insights2025[0], gallery: insights2025,
  },
  {
    id: 'inner-peace', year: '2023', title: 'DISCOVER YOUR INNER PEACE', partner: 'TDS · MB DESIGNS × MOHM × AUREA',
    kicker: 'AN IMMERSIVE DESIGN SANCTUARY',
    summary: 'Three creative forces use color, material, texture, light and sound to invite visitors into a calm, restorative design experience.',
    cover: innerPeace[0], gallery: innerPeace,
  },
  {
    id: 'cda-2022', year: '2022', title: 'CDA 2022', partner: 'MB DESIGNS × CDA',
    kicker: 'PAST AND PRESENT',
    summary: 'A curated interior installation that brings memory and modern expression together through art, sculptural furniture, classical detailing and a vivid contemporary palette.',
    cover: cda2022[7], gallery: cda2022,
  },
  {
    id: 'guc-2020', year: '2020', title: 'GUC 2020', partner: 'MB DESIGNS × GUC',
    kicker: 'DESIGN PRACTICE IN CONVERSATION',
    summary: 'A university talk and panel gathering students, educators and practicing designers for an open exchange on creative thinking and the realities of professional design practice.',
    cover: guc2020[0], gallery: guc2020,
  },
  {
    id: 'tds-2019', year: '2019', title: 'TDS 2019', partner: 'MB DESIGNS × THE DESIGN SHOW',
    kicker: 'DESIGN IN PRACTICE',
    summary: 'A live talk and workshop connecting designers and emerging creatives through practical insight, open discussion, sketching and a shared belief in the value of design.',
    cover: tds2019[0], gallery: tds2019,
  },
  {
    id: 'cda-2019', year: '2019', title: 'CDA 2019', partner: 'MB DESIGNS × CDA',
    kicker: 'TREND / STYLE VS. CUSTOMIZED',
    summary: 'A focused design discussion exploring the relationship between trends, personal style and customized creative expression.',
    cover: cda2019[6], gallery: cda2019,
  },
  {
    id: 'meuble-2019', year: '2019', title: 'TIMELESS EXPRESSION', partner: 'MB DESIGNS × CDW',
    kicker: 'THREE DISTINCT BOOTH EXPERIENCES',
    summary: 'Classic proportion, bold geometry and sculptural furniture come together across three complementary exhibition concepts.',
    cover: meuble2019[0], gallery: [...meuble2019, ...meuble2018],
  },
  {
    id: 'cda-2018', year: '2018', title: 'CDA 2018', partner: 'MB DESIGNS × CDA',
    kicker: 'DESIGN, A DAILY PHENOMENON',
    summary: 'A Cairo Design Award showcase and talk exploring how design surrounds everyday life through the products we use and the spaces we inhabit.',
    cover: cda2018[7], gallery: cda2018,
  },
  {
    id: 'glc-2018', year: '2018', title: 'COLOR IN MOTION', partner: 'MOHAMED BADR × GLC',
    kicker: 'A PLAYFUL ARCHITECTURAL LANGUAGE',
    summary: 'Everyday forms become a vivid spatial experience celebrating color, movement and the role of design in daily life.',
    cover: glc2018[0], gallery: glc2018,
  },
] as const

export const Route = createFileRoute('/events-press')({
  loader: () => getCMSEventsPress(),
  staleTime: 0,
  head: () => ({
    meta: [
      { title: 'Events / Press | MB Designs' },
      { name: 'description', content: 'Browse MB Designs events, exhibitions, collaborations and press coverage.' },
    ],
    links: [{ rel: 'preload', as: 'image', href: heroImage }],
  }),
  component: EventsPressPage,
})

function EventsPressPage() {
  const cms = Route.useLoaderData()
  const pageEvents: readonly EventItem[] = cms?.events ?? events
  const pagePublications = cms?.publications ?? pressPublications
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<HubView>('events')
  const [selected, setSelected] = useState<EventItem | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 80)
    const root = pageRef.current
    if (!root) return () => window.clearTimeout(timer)
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }), { rootMargin: '0px 0px -7% 0px', threshold: 0.06 })
    root.querySelectorAll('[data-reveal]').forEach((item) => observer.observe(item))
    return () => { window.clearTimeout(timer); observer.disconnect() }
  }, [view])

  useEffect(() => {
    if (!selected) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null) }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [selected])

  const changeView = (nextView: HubView) => {
    setView(nextView)
    window.requestAnimationFrame(() => document.getElementById('events-browser')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <div ref={pageRef} className={ready ? 'events-site events-hub-site is-ready' : 'events-site events-hub-site'}>
      <main id="top">
        <Container as="section" className="events-hero site-page-hero" fluid aria-labelledby="events-hero-title">
          <img src={heroImage} alt="MB Designs event gathering" width="720" height="320" fetchPriority="high" />
          <div className="events-hero-shade" />
          <Container className="events-hub-hero-inner site-page-hero__inner">
            <PageHeroCopy
              id="events-hero-title"
              className="events-hero-copy events-hub-hero-copy"
              eyebrow="MB DESIGNS · CAIRO / DUBAI"
              title={<EditorialTitle lines={['EVENTS', '& PRESS']} />}
              lead="Exhibitions, collaborations, conversations and stories from our studio."
            />
            <a className="events-hub-scroll" href="#events-browser">EXPLORE <ArrowIcon direction="down" /></a>
          </Container>
        </Container>

        <Container as="section" id="events-browser" className="events-browser">
          <SectionHeading
            id="events-browser-title"
            className="events-browser-intro"
            eyebrow="DISCOVER THE MOMENTS BEHIND OUR WORK"
            title={<>CHOOSE WHAT YOU<br />WANT TO <em>EXPLORE</em></>}
            align="start"
          />

          <div className="events-view-tabs" role="tablist" aria-label="Events and press sections">
            <button type="button" role="tab" aria-selected={view === 'events'} className={view === 'events' ? 'is-active' : ''} onClick={() => changeView('events')}>
              EVENTS <span>{String(pageEvents.length).padStart(2, '0')}</span>
            </button>
            <button type="button" role="tab" aria-selected={view === 'press'} className={view === 'press' ? 'is-active' : ''} onClick={() => changeView('press')}>
              PRESS <span>{String(pagePublications.length).padStart(2, '0')}</span>
            </button>
          </div>

          {view === 'events' ? (
            <div role="tabpanel" className="events-panel">
              <div className="event-card-grid">
                {pageEvents.map((item, index) => (
                  <article className="event-browser-card" data-reveal key={item.id} style={{ '--delay': `${index * 70}ms` } as React.CSSProperties}>
                    <button type="button" onClick={() => setSelected(item)} aria-label={`View ${item.title}, ${item.year}`}>
                      <img src={image(item.cover)} alt={`${item.title} event`} width="900" height="1120" loading="lazy" decoding="async" />
                      <span className="event-card-wash" />
                      <span className="event-card-number">{String(index + 1).padStart(2, '0')}</span>
                      <span className="event-card-content">
                        <small>{item.year} · {item.partner}</small>
                        <strong>{item.title}</strong>
                        <em>VIEW EVENT <ArrowIcon /></em>
                      </span>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div role="tabpanel" className="press-browser-panel">
              <div className="press-browser-feature" data-reveal>
                <img src={pressHero} alt="MB Designs architectural project featured in the press" width="1920" height="1080" loading="lazy" decoding="async" />
                <div><p>IN THE NEWS</p><h2>WHERE OUR WORK<br />MAKES HEADLINES</h2></div>
              </div>
              <div className="press-browser-copy" data-reveal>
                <h3>IN PRINT</h3>
                <p>Explore magazine features, interviews and cover stories about MB Designs. Open a publication to read the full PDF.</p>
              </div>
              <div className="press-publications" aria-label="Press publications">
                {pagePublications.map((publication) => {
                  const uploadedPages = 'pages' in publication && Array.isArray(publication.pages) ? publication.pages : []
                  const pageCount = Math.max(1, uploadedPages.length || publication.pageCount)
                  return (
                    <a
                    className={`press-publication${publication.slug === 'cover-feature' ? ' press-publication--cover-feature' : ''}`}
                    href={'pdf' in publication && publication.pdf ? publication.pdf : `/assets/press/${publication.slug}.pdf`}
                    key={publication.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read ${publication.title}, PDF, ${publication.size}, opens in a new tab`}
                  >
                    <div className="press-publication__cover">
                      <div
                        className="press-publication__pages"
                        style={{
                          height: `${pageCount * 100}%`,
                          '--page-height': `${100 / pageCount}%`,
                          '--scroll-distance': `${((pageCount - 1) / pageCount) * 100}%`,
                          '--scroll-duration': `${'scrollDuration' in publication ? publication.scrollDuration : Math.max(pressHoverScroll.minimumSeconds, pageCount * pressHoverScroll.secondsPerPage)}s`,
                        } as React.CSSProperties}
                      >
                        {(uploadedPages.length ? uploadedPages : Array.from({ length: pageCount }, (_, pageIndex) =>
                          `/assets/press/previews/${'previewSlug' in publication ? publication.previewSlug : publication.slug}-${pageIndex + 1}.webp`
                        )).map((pageSource, pageIndex) => (
                          <img
                            src={pageSource}
                            alt={pageIndex === 0 ? `${publication.title} first page` : ''}
                            width="640"
                            height="853"
                            loading="lazy"
                            decoding="async"
                            key={`${publication.slug}-${pageIndex + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="press-publication__edition">{publication.edition}</span>
                    <h3>{publication.title}</h3>
                  </a>
                  )
                })}
              </div>
            </div>
          )}
        </Container>
      </main>
      {selected && <EventDialog event={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function EventDialog({ event, onClose }: { event: EventItem; onClose: () => void }) {
  return (
    <div className="event-dialog" role="dialog" aria-modal="true" aria-labelledby="event-dialog-title" onMouseDown={(click) => { if (click.target === click.currentTarget) onClose() }}>
      <div className="event-dialog-shell">
        <button className="event-dialog-close" type="button" onClick={onClose} autoFocus aria-label="Close event details"><span aria-hidden="true">×</span></button>
        <header>
          <div><span>{event.year}</span><small>{event.partner}</small></div>
          <h2 id="event-dialog-title">{event.title}</h2>
          <p>{event.kicker}</p>
        </header>
        <div className="event-dialog-story"><p>{event.summary}</p><span>{String(event.gallery.length).padStart(2, '0')} IMAGES</span></div>
        <div className="event-dialog-gallery">
          {event.gallery.map((source, index) => (
            <figure key={`${source[0]}-${index}`}>
              <img src={image(source)} alt={`${event.title} — view ${index + 1}`} width="1500" height="1000" loading={index < 3 ? 'eager' : 'lazy'} decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}
