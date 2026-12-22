import type { Access, AccessArgs } from 'payload'

export const authenticated = ({ req }: AccessArgs): boolean => Boolean(req.user)
export const publishedOrAuthenticated: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
export const editorAccess = { create: authenticated, update: authenticated, delete: authenticated }
