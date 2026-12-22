import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'

mkdirSync('.data/media', { recursive: true })
const env = existsSync('.env') ? readFileSync('.env', 'utf8') : ''
if (!/^PAYLOAD_SECRET=.+/m.test(env)) {
  appendFileSync('.env', `\nPAYLOAD_SECRET=${randomBytes(32).toString('hex')}\n`)
  console.info('Created a private Payload secret in .env.')
}
console.info('CMS storage is ready in .data/.')
