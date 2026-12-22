import { readFileSync, existsSync, statSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const read = (file) => readFileSync(file, 'utf8')
const includes = (source, values, label) => values.forEach((value) => assert(source.includes(value), `${label}: missing ${value}`))
const mode = process.argv[2]
const pkg = JSON.parse(read('package.json'))

if (mode === 'foundation') {
  for (const name of ['payload', '@payloadcms/db-d1-sqlite', '@payloadcms/db-sqlite', '@payloadcms/richtext-lexical', '@payloadcms/storage-r2', '@payloadcms/tanstack-start', '@payloadcms/ui']) {
    assert.equal(pkg.dependencies[name], '4.0.0-canary.26', `${name} must match Euroconsult`)
  }
  assert.equal(pkg.dependencies.react, '19.2.8')
  assert.equal(pkg.dependencies['react-dom'], '19.2.8')
  assert.equal(pkg.devDependencies['react-server-dom-webpack'], '19.2.8')
  includes(read('src/payload.config.ts'), ['sqliteAdapter', '.data/mb-designs.db', 'PAYLOAD_SECRET'], 'local config')
  includes(read('src/payload.cloudflare.config.ts'), ['sqliteD1Adapter', 'r2Storage', 'env.DB', 'env.MEDIA'], 'cloudflare config')
  includes(read('wrangler.jsonc'), ['"binding": "DB"', '"binding": "MEDIA"', 'new_module_registry'], 'wrangler')
  console.log('cms foundation verification passed')
} else if (mode === 'runtime') {
  const tree = read('src/routeTree.gen.ts')
  includes(tree, ["path: '/admin/'", "path: '/api/$'"], 'route tree')
  includes(read('src/cms/access.ts'), ['Boolean(req.user)', "_status: { equals: 'published' }"], 'access')
  includes(read('src/cms/collections.ts'), ["slug: 'users'", 'auth: true', "slug: 'inquiries'", 'read: authenticated'], 'private collections')
  assert(existsSync('src/routes/_payload/importMap.js'))
  console.log('cms runtime verification passed')
} else if (mode === 'schemas') {
  const collections = read('src/cms/collections.ts')
  for (const slug of ['project-categories', 'projects', 'team-groups', 'team-members', 'awards', 'events', 'press-publications', 'careers', 'services', 'partners', 'media', 'users']) {
    assert(collections.includes(`slug: '${slug}'`), `missing collection ${slug}`)
  }
  includes(`${collections}\n${read('src/cms/fields.ts')}`, ["name: 'sortOrder'", "defaultSort: 'sortOrder'", 'versions: drafts'], 'ordered draft schemas')
  const globals = read('src/cms/globals.ts')
  for (const slug of ['home-page', 'about-page', 'projects-page', 'team-page', 'awards-page', 'events-press-page', 'careers-page', 'site-settings']) {
    assert(globals.includes(`slug: '${slug}'`), `missing global ${slug}`)
  }
  console.log('cms schema verification passed')
} else if (mode === 'ordering') {
  const globals = read('src/cms/globals.ts')
  includes(globals, [
    "orderedRelationships('featuredProjects'", "orderedRelationships('services'", "orderedRelationships('partners'",
    "orderedRelationships('categories'", "orderedRelationships('members'", "orderedRelationships('awards'",
    "orderedRelationships('events'", "orderedRelationships('publications'", "orderedRelationships('opportunities'",
  ], 'page ordering')
  includes(read('src/cms/fields.ts'), ["type: 'array'", 'Drag rows to set the exact order'], 'drag ordering')
  includes(read('src/functions/cms-content.ts'), ["sort: ['sortOrder', 'id']", 'page.categories', 'page.groups', 'page.services', 'page.events', 'page.opportunities'], 'stable public ordering')
  console.log('cms ordering verification passed')
} else if (mode === 'seed') {
  const seed = read('scripts/seed-cms.ts')
  includes(seed, ['existingBy', 'ensureMedia', 'updateIfEmpty', 'mediaCache'], 'idempotent seed')
  assert(existsSync('.data/mb-designs.db') && statSync('.data/mb-designs.db').size > 0, 'seed database missing')
  console.log('cms seed verification passed')
} else if (mode === 'frontend') {
  const checks = {
    'src/routes/index.tsx': ['getCMSHome', 'cms?.services ?? services'],
    'src/routes/projects.index.tsx': ['getCMSProjects', 'Route.useLoaderData() ?? projectCategories'],
    'src/routes/projects.$category.index.tsx': ['getCMSProjects', 'cmsCategories?.find'],
    'src/routes/projects.$category.$project.tsx': ['getCMSProject', 'cmsDetail ?? getProjectDetail'],
    'src/routes/team.tsx': ['getCMSTeam', 'Route.useLoaderData() ?? teamGroups'],
    'src/routes/awards.tsx': ['getCMSAwardOrder', 'cmsOrder'],
    'src/routes/events-press.tsx': ['getCMSEventsPress', 'cms?.events ?? events'],
    'src/routes/career.tsx': ['getCMSCareers', 'Route.useLoaderData() ?? careerOpportunities'],
  }
  for (const [file, values] of Object.entries(checks)) includes(read(file), values, file)
  includes(read('src/functions/cms-content.ts'), [
    'value.sourcePath || value.url', 'publication.previewSlug', "'previewSlug' in original",
    'const categoryById = new Map', 'categoryById.get(id)',
  ], 'cms media URLs')
  console.log('cms frontend verification passed')
} else {
  throw new Error(`Unknown verification mode: ${mode}`)
}
