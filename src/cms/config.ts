import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import type { Config } from 'payload'
import path from 'node:path'
import {
  Awards, Careers, Events, Inquiries, Media, Partners, PressPublications,
  ProjectCategories, Projects, Services, TeamGroups, TeamMembers, Users,
} from './collections'
import {
  AboutPage, AwardsPage, CareersPage, EventsPressPage, HomePage,
  ProjectsPage, SiteSettings, TeamPage,
} from './globals'

type RuntimeConfig = Pick<Config, 'db' | 'secret' | 'sharp' | 'storage' | 'logger' | 'serverURL'>

export function createCMSConfig(runtime: RuntimeConfig) {
  const root = process.cwd()
  return buildConfig({
    ...runtime,
    admin: {
      user: 'users', meta: { titleSuffix: ' — MB Designs CMS' },
      importMap: { baseDir: path.resolve(root, 'src'), importMapFile: path.resolve(root, 'src/routes/_payload/importMap.js') },
      components: {
        providers: [{
          path: '/cms/components/PayloadNavigationProvider',
          exportName: 'PayloadNavigationProvider',
        }],
      },
    },
    collections: [
      Users, Media, ProjectCategories, Projects, TeamGroups, TeamMembers,
      Awards, Events, PressPublications, Careers, Services, Partners, Inquiries,
    ],
    globals: [HomePage, AboutPage, ProjectsPage, TeamPage, AwardsPage, EventsPressPage, CareersPage, SiteSettings],
    editor: lexicalEditor(), telemetry: false,
    typescript: { outputFile: path.resolve(root, 'src/payload-types.ts') },
  })
}
