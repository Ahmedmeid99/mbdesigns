import type { ListViewClientProps, ListViewServerProps } from 'payload'
import { MediaViewSwitcher, type MediaListDocument } from './MediaViewSwitcher'

export function MediaGridView(props: ListViewServerProps) {
  const clientProps: ListViewClientProps = {
    AfterList: props.AfterList,
    AfterListTable: props.AfterListTable,
    baseFilter: props.baseFilter,
    beforeActions: props.beforeActions,
    BeforeList: props.BeforeList,
    BeforeListTable: props.BeforeListTable,
    collectionSlug: props.collectionSlug,
    columnState: props.columnState,
    Description: props.Description,
    disableBulkDelete: props.disableBulkDelete,
    disableBulkEdit: props.disableBulkEdit,
    disableQueryPresets: props.disableQueryPresets,
    enableRowSelections: props.enableRowSelections,
    hasCreatePermission: props.hasCreatePermission,
    hasDeletePermission: props.hasDeletePermission,
    hasTrashPermission: props.hasTrashPermission,
    hierarchyData: props.hierarchyData,
    HierarchyIcon: props.HierarchyIcon,
    listMenuItems: props.listMenuItems,
    newDocumentURL: props.newDocumentURL,
    NoResults: props.NoResults,
    queryPreset: props.queryPreset,
    queryPresetPermissions: props.queryPresetPermissions,
    renderedFilters: props.renderedFilters,
    resolvedFilterOptions: props.resolvedFilterOptions,
    Table: props.Table,
    viewType: props.viewType,
  }

  return <MediaViewSwitcher {...clientProps} mediaDocs={props.data.docs as MediaListDocument[]} />
}
