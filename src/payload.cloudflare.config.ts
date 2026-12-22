import { env } from 'cloudflare:workers'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'
import { createCMSConfig } from './cms/config'

export default createCMSConfig({
  secret: env.PAYLOAD_SECRET, serverURL: env.PAYLOAD_PUBLIC_SERVER_URL,
  db: sqliteD1Adapter({ binding: env.DB, push: false }),
  storage: [r2Storage({ bucket: env.MEDIA, collections: { media: true } })],
  logger: { options: { level: 'info' } },
})
