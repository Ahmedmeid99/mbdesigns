import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { authenticated, editorAccess, publishedOrAuthenticated } from './access'
import { imageUpload, metaDescriptionField, sortOrderField } from './fields'

const drafts = { drafts: true, maxPerDoc: 25 } as const
const publicDraftAccess = { ...editorAccess, read: publishedOrAuthenticated, readVersions: authenticated }
const toSlug = (value: string) => value
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

export const Users: CollectionConfig = {
  slug: 'users', auth: true,
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email'] },
  access: { ...editorAccess, read: authenticated, admin: authenticated },
  fields: [{ name: 'name', type: 'text', required: true }],
}

export const Media: CollectionConfig = {
  slug: 'media', access: { ...editorAccess, read: () => true },
  admin: {
    useAsTitle: 'alt',
    components: {
      views: {
        list: {
          Component: {
            path: '/cms/admin/MediaGridView',
            exportName: 'MediaGridView',
          },
        },
      },
    },
  },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'caption', type: 'text' },
    { name: 'sourcePath', type: 'text', unique: true, index: true, admin: { hidden: true } },
  ],
  upload: {
    staticDir: path.resolve(process.env.MEDIA_DIR || '.data/media'),
    mimeTypes: ['image/*', 'application/pdf', 'video/mp4'],
    adminThumbnail: 'thumbnail',
    imageSizes: [{ name: 'thumbnail', width: 300, withoutEnlargement: true }],
  },
}

export const ProjectCategories: CollectionConfig = {
  slug: 'project-categories', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Projects', defaultColumns: ['name', 'slug', 'sortOrder'] },
  access: { ...editorAccess, read: () => true },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    sortOrderField,
    imageUpload('cardImage', 'Card image', true), imageUpload('heroImage', 'Hero image', true),
    { name: 'heroLineOne', type: 'text', required: true },
    { name: 'heroLineTwo', type: 'text', required: true },
    { name: 'subtitle', type: 'text', required: true },
    { name: 'layout', type: 'select', required: true, defaultValue: 'three-standard', options: ['three-standard', 'three-compact', 'two-tall'] },
  ],
}

export const Projects: CollectionConfig = {
  slug: 'projects', defaultSort: 'sortOrder',
  admin: {
    useAsTitle: 'title', group: 'Projects', defaultColumns: ['title', 'category', 'sortOrder', '_status'],
    preview: (doc) => typeof doc.slug === 'string' && typeof doc.categorySlug === 'string'
      ? `/projects/${doc.categorySlug}/${doc.slug}` : '/projects',
  },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'categorySlug', type: 'text', required: true, admin: { position: 'sidebar', readOnly: true } },
    { name: 'category', type: 'relationship', relationTo: 'project-categories', required: true, index: true },
    sortOrderField,
    { name: 'cardShape', type: 'select', required: true, defaultValue: 'medium', options: ['portrait', 'wide', 'medium'] },
    imageUpload('coverImage', 'Cover image', true),
    { name: 'location', type: 'text' }, { name: 'space', type: 'text' },
    { name: 'scopeOfWork', type: 'text' }, { name: 'description', type: 'textarea' },
    {
      name: 'gallery', type: 'array', admin: { description: 'Drag images to set their exact gallery order.' },
      fields: [imageUpload('image', 'Image', true)],
    },
    metaDescriptionField,
  ],
}

export const TeamGroups: CollectionConfig = {
  slug: 'team-groups', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Team', defaultColumns: ['name', 'sortOrder'] },
  access: { ...editorAccess, read: () => true },
  fields: [{ name: 'name', type: 'text', required: true }, sortOrderField],
}

export const TeamMembers: CollectionConfig = {
  slug: 'team-members', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Team', defaultColumns: ['name', 'role', 'group', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'name', type: 'text', required: true }, { name: 'role', type: 'text', required: true },
    { name: 'group', type: 'relationship', relationTo: 'team-groups', required: true },
    imageUpload('portrait', 'Portrait', true), sortOrderField,
  ],
}

export const Awards: CollectionConfig = {
  slug: 'awards', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Recognition', defaultColumns: ['name', 'year', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'name', type: 'text', required: true }, { name: 'year', type: 'text' },
    { name: 'category', type: 'text' }, { name: 'description', type: 'textarea', required: true },
    imageUpload('image', 'Award image', true),
    { name: 'certificates', type: 'array', admin: { description: 'Drag certificates to set their order.' }, fields: [imageUpload('image', 'Certificate', true), { name: 'label', type: 'text' }] },
    { name: 'project', type: 'relationship', relationTo: 'projects' }, sortOrderField,
  ],
}

export const Events: CollectionConfig = {
  slug: 'events', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'title', group: 'Events & Press', defaultColumns: ['title', 'year', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'title', type: 'text', required: true }, { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'year', type: 'text', required: true }, { name: 'partner', type: 'text' },
    imageUpload('coverImage', 'Cover image', true),
    { name: 'gallery', type: 'array', admin: { description: 'Drag images to set their order.' }, fields: [imageUpload('image', 'Image', true)] },
    sortOrderField,
  ],
}

export const PressPublications: CollectionConfig = {
  slug: 'press-publications', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'title', group: 'Events & Press', defaultColumns: ['title', 'edition', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  hooks: {
    beforeValidate: [({ data }) => {
      if (data && !data.slug && typeof data.title === 'string') {
        const edition = typeof data.edition === 'string' ? data.edition : ''
        data.slug = toSlug([data.title, edition].filter(Boolean).join(' '))
      }
      return data
    }],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Leave empty to generate it from the title and edition. Existing slugs are never changed automatically.',
      },
    },
    { name: 'previewSlug', type: 'text', admin: { hidden: true } },
    { name: 'edition', type: 'text', required: true },
    { name: 'fileSize', type: 'text', admin: { hidden: true } },
    { name: 'pageCount', type: 'number', admin: { hidden: true } },
    { name: 'scrollDuration', type: 'number', admin: { description: 'Optional hover-scroll duration in seconds.' } },
    { name: 'pdf', type: 'upload', relationTo: 'media' },
    imageUpload('coverImage', 'Cover image'),
    {
      name: 'gallery',
      label: 'Publication pages',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: {
        description: 'Upload every publication page, then drag images to set the hover-scroll order.',
        isSortable: true,
      },
    },
    sortOrderField,
  ],
}

export const Careers: CollectionConfig = {
  slug: 'careers', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'title', group: 'Careers', defaultColumns: ['title', 'isOpen', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'type', type: 'select', required: true, options: ['career', 'internship', 'supplier'] },
    { name: 'description', type: 'textarea' },
    { name: 'requirements', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'applicationEmail', type: 'email', required: true },
    { name: 'isOpen', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } }, sortOrderField,
  ],
}

export const Services: CollectionConfig = {
  slug: 'services', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Home', defaultColumns: ['name', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'scope', type: 'array', admin: { description: 'Drag rows to reorder the scope list.' }, fields: [{ name: 'text', type: 'text', required: true }] },
    sortOrderField,
  ],
}

export const Partners: CollectionConfig = {
  slug: 'partners', defaultSort: 'sortOrder',
  admin: { useAsTitle: 'name', group: 'Home', defaultColumns: ['name', 'sector', 'sortOrder', '_status'] },
  access: publicDraftAccess, versions: drafts,
  fields: [
    { name: 'name', type: 'text', required: true }, { name: 'sector', type: 'text' },
    imageUpload('logo', 'Logo', true), sortOrderField,
  ],
}

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: { useAsTitle: 'name', group: 'Private', defaultColumns: ['name', 'email', 'status', 'createdAt'] },
  access: { create: () => false, read: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: 'name', type: 'text', required: true }, { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' }, { name: 'subject', type: 'text' }, { name: 'message', type: 'textarea' },
    { name: 'status', type: 'select', defaultValue: 'new', options: ['new', 'in-progress', 'resolved'] },
  ],
}
