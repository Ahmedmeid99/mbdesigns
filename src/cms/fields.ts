import type { CollectionSlug, Field } from 'payload'

export const sortOrderField: Field = {
  name: 'sortOrder', label: 'Display order', type: 'number', required: true,
  defaultValue: 0, index: true,
  admin: { position: 'sidebar', description: 'Lower numbers appear first. Equal values use record ID as a stable tie-breaker.' },
}

export const metaDescriptionField: Field = {
  name: 'metaDescription', type: 'textarea', maxLength: 200,
  admin: { description: 'Optional search engine description.' },
}

export const imageUpload = (name: string, label?: string, required = false): Field => ({
  name, label, type: 'upload', relationTo: 'media', required,
  filterOptions: { mimeType: { contains: 'image/' } },
})

export const videoUpload = (name: string, label?: string, required = false): Field => ({
  name, label, type: 'upload', relationTo: 'media', required,
  filterOptions: { mimeType: { contains: 'video/' } },
})

export const orderedRelationships = (name: string, relationTo: CollectionSlug, label?: string): Field => ({
  name, label, type: 'array',
  admin: { description: 'Drag rows to set the exact order on this page.' },
  fields: [{ name: 'item', type: 'relationship', relationTo, required: true }],
})
