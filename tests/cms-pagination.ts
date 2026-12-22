import { strict as assert } from 'node:assert'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const databaseURL = process.env.DATABASE_URL || `file:${path.resolve('.data/mb-designs.db')}`
assert(databaseURL.startsWith('file:'), 'Pagination tests are restricted to a local SQLite file database.')
assert(process.env.NODE_ENV !== 'production', 'Pagination tests must not run with NODE_ENV=production.')

const payload = await getPayload({ config })
const query = (page: number, limit: number) => payload.find({
  collection: 'media',
  page,
  limit,
  sort: '-alt',
  depth: 0,
  overrideAccess: true,
})

const first = await query(1, 10)
const second = await query(2, 10)

assert.equal(first.page, 1)
assert.equal(first.limit, 10)
assert.equal(first.docs.length, 10)
assert.equal(first.hasPrevPage, false)
assert.equal(first.hasNextPage, true)
assert.equal(first.prevPage, null)
assert.equal(first.nextPage, 2)

assert.equal(second.page, 2)
assert.equal(second.limit, 10)
assert.equal(second.docs.length, 10)
assert.equal(second.hasPrevPage, true)
assert.equal(second.prevPage, 1)
assert.equal(second.nextPage, 3)

const firstIDs = new Set(first.docs.map((item) => item.id))
assert(second.docs.every((item) => !firstIDs.has(item.id)), 'Page 2 must not repeat records from page 1.')
console.log('PAGINATION ARROWS passed (page 1 → 2 and page 2 → 1 metadata is correct)')

for (const limit of [10, 25, 50]) {
  const result = await query(1, limit)
  assert.equal(result.limit, limit)
  assert.equal(result.docs.length, Math.min(limit, result.totalDocs))
  assert.equal(result.totalPages, Math.ceil(result.totalDocs / limit))
  console.log(`PER PAGE ${limit} passed (${result.docs.length} rows, ${result.totalPages} pages)`)
}

console.log('CMS pagination and page-size test passed.')
process.exit(0)
