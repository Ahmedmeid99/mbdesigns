import { strict as assert } from 'node:assert'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const categories = await payload.find({ collection: 'project-categories', sort: ['sortOrder', 'id'], pagination: false })
const projects = await payload.find({ collection: 'projects', where: { _status: { equals: 'published' } }, sort: ['sortOrder', 'id'], pagination: false, overrideAccess: false })
const team = await payload.find({ collection: 'team-members', where: { _status: { equals: 'published' } }, pagination: false, overrideAccess: false })
const home = await payload.findGlobal({ slug: 'home-page', depth: 0 })
const projectPage = await payload.findGlobal({ slug: 'projects-page', depth: 0 })
const teamPage = await payload.findGlobal({ slug: 'team-page', depth: 0 })
const eventPage = await payload.findGlobal({ slug: 'events-press-page', depth: 0 })

assert.equal(categories.totalDocs, 6)
assert.equal(projects.totalDocs, 44)
assert(team.totalDocs >= 15)
assert.equal(projectPage.categories?.length, 6)
assert.equal(teamPage.groups?.length, 5)
assert.equal(home.services?.length, 6)
assert((home.partners?.length || 0) >= 40)
assert((eventPage.events?.length || 0) >= 10)
assert((eventPage.publications?.length || 0) >= 20)
assert(projects.docs.every((project) => project._status === 'published'))
console.log('cms database assertions passed')
process.exit(0)
