import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { createCMSConfig } from './cms/config'

const root = process.cwd()
const secret = process.env.PAYLOAD_SECRET
if (!secret) throw new Error('PAYLOAD_SECRET is required. Run `npm run cms:setup` and restart.')
mkdirSync(path.resolve(root, '.data'), { recursive: true })

export default createCMSConfig({
  secret, serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || '',
  db: sqliteAdapter({
    push: true,
    client: { url: process.env.DATABASE_URL || `file:${path.resolve(root, '.data/mb-designs.db')}` },
    busyTimeout: 10000, wal: true,
  }),
  sharp,
})
