'use client'

import { DefaultListView } from '@payloadcms/ui'
import type { ListViewClientProps } from 'payload'
import { useEffect, useMemo, useState } from 'react'
import './media-grid.css'

export type MediaListDocument = {
  id: number | string
  alt?: string | null
  filename?: string | null
  mimeType?: string | null
  thumbnailURL?: string | null
  url?: string | null
  sizes?: { thumbnail?: { url?: string | null } | null } | null
}

type Props = ListViewClientProps & { mediaDocs: MediaListDocument[] }
type MediaViewMode = 'grid' | 'table'

const preferenceKey = 'mb-designs-media-view'

export function MediaViewSwitcher({ mediaDocs, ...listProps }: Props) {
  const [mode, setMode] = useState<MediaViewMode>('table')

  useEffect(() => {
    const saved = window.localStorage.getItem(preferenceKey)
    if (saved === 'grid' || saved === 'table') setMode(saved)
  }, [])

  const selectMode = (nextMode: MediaViewMode) => {
    setMode(nextMode)
    window.localStorage.setItem(preferenceKey, nextMode)
  }

  const collectionURL = listProps.newDocumentURL.replace(/\/create(?:\?.*)?$/, '')
  const mediaGrid = useMemo(() => (
    <div className="media-grid" aria-label="Media gallery">
      {mediaDocs.map((doc) => {
        const imageSource = doc.sizes?.thumbnail?.url || doc.thumbnailURL || doc.url
        const isImage = doc.mimeType?.startsWith('image/') && imageSource
        return (
          <a className="media-grid__item" href={`${collectionURL}/${doc.id}`} key={doc.id}>
            <span className="media-grid__preview">
              {isImage ? (
                <img
                  src={imageSource}
                  alt={doc.alt || doc.filename || ''}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 640px) 50vw, (max-width: 1100px) 25vw, 220px"
                />
              ) : (
                <span className="media-grid__file-type">{doc.mimeType?.split('/')[1]?.toUpperCase() || 'FILE'}</span>
              )}
            </span>
            <strong>{doc.alt || doc.filename || `Media ${doc.id}`}</strong>
            {doc.filename && <small>{doc.filename}</small>}
          </a>
        )
      })}
    </div>
  ), [collectionURL, mediaDocs])

  const viewToggle = (
    <div className="media-view-toggle" role="group" aria-label="Media display">
      <button type="button" aria-pressed={mode === 'table'} onClick={() => selectMode('table')}>TABLE</button>
      <button type="button" aria-pressed={mode === 'grid'} onClick={() => selectMode('grid')}>IMAGES</button>
    </div>
  )

  return (
    <DefaultListView
      {...listProps}
      BeforeListTable={<>{listProps.BeforeListTable}{viewToggle}</>}
      Table={mode === 'grid' ? mediaGrid : listProps.Table}
    />
  )
}
