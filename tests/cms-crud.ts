import { strict as assert } from 'node:assert'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const databaseURL = process.env.DATABASE_URL || `file:${path.resolve('.data/mb-designs.db')}`
assert(databaseURL.startsWith('file:'), 'CRUD tests are restricted to a local SQLite file database.')
assert(process.env.NODE_ENV !== 'production', 'CRUD tests must not run with NODE_ENV=production.')

const payload = await getPayload({ config })
const marker = `__CMS CRUD TEST__ ${Date.now()}`
const originalHome = await payload.findGlobal({ slug: 'home-page', depth: 0, overrideAccess: true })
const originalServiceOrder = (originalHome.services || []).flatMap((row) => {
  const id = typeof row.item === 'object' ? row.item?.id : row.item
  return typeof id === 'number' ? [{ item: id }] : []
})

let createdID: number | undefined
let homeWasChanged = false

try {
  const created = await payload.create({
    collection: 'services',
    overrideAccess: true,
    data: {
      name: marker,
      scope: [{ text: 'CREATE verified' }],
      sortOrder: 9999,
      _status: 'draft',
    },
  })
  createdID = created.id
  assert.equal(created.name, marker)
  assert.equal(created._status, 'draft')
  console.log(`CREATE passed (services:${createdID})`)

  const hiddenDraft = await payload.find({
    collection: 'services',
    where: { id: { equals: createdID } },
    overrideAccess: false,
    draft: false,
    limit: 1,
  })
  assert.equal(hiddenDraft.totalDocs, 0, 'Draft service must not be publicly readable.')

  const read = await payload.findByID({
    collection: 'services', id: createdID, overrideAccess: true,
  })
  assert.equal(read.name, marker)
  assert.equal(read.scope?.[0]?.text, 'CREATE verified')
  console.log('READ passed (private draft visible, public draft hidden)')

  const updated = await payload.update({
    collection: 'services',
    id: createdID,
    overrideAccess: true,
    data: {
      name: `${marker} UPDATED`,
      scope: [{ text: 'UPDATE verified' }, { text: 'Ordering verified' }],
      sortOrder: -1,
      _status: 'published',
    },
  })
  assert.equal(updated.name, `${marker} UPDATED`)
  assert.equal(updated.scope?.length, 2)
  assert.equal(updated.sortOrder, -1)
  assert.equal(updated._status, 'published')

  const publicRead = await payload.find({
    collection: 'services',
    where: { id: { equals: createdID } },
    overrideAccess: false,
    draft: false,
    limit: 1,
  })
  assert.equal(publicRead.totalDocs, 1, 'Published service must be publicly readable.')
  console.log('UPDATE passed (including draft-to-published transition)')

  assert(originalServiceOrder.length >= 2, 'Home page needs at least two services for the ordering test.')
  const reorderedServices = [originalServiceOrder[1], originalServiceOrder[0], ...originalServiceOrder.slice(2)]
  homeWasChanged = true
  await payload.updateGlobal({
    slug: 'home-page',
    overrideAccess: true,
    data: { services: reorderedServices },
  })

  const orderedHome = await payload.findGlobal({ slug: 'home-page', depth: 0, overrideAccess: true })
  const firstServiceID = typeof orderedHome.services?.[0]?.item === 'object'
    ? orderedHome.services[0].item?.id
    : orderedHome.services?.[0]?.item
  assert.equal(firstServiceID, reorderedServices[0].item)
  console.log('PAGE ORDER passed (existing services reordered and original order queued for restore)')
} finally {
  if (homeWasChanged) {
    await payload.updateGlobal({
      slug: 'home-page', overrideAccess: true, data: { services: originalServiceOrder },
    })
  }
  if (createdID) {
    await payload.delete({ collection: 'services', id: createdID, overrideAccess: true })
    const deleted = await payload.find({
      collection: 'services', where: { id: { equals: createdID } }, overrideAccess: true, limit: 1,
    })
    assert.equal(deleted.totalDocs, 0)
  }
}

console.log('DELETE passed')
console.log('CMS CRUD test passed; original page order was restored.')
process.exit(0)
