import { type DragEvent, useEffect, useRef, useState } from 'react'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import {
  deleteMediaByPath,
  listMediaFiles,
  MEDIA_FOLDERS,
  uploadMediaImage,
} from '@/services/adminMediaService'
import type { AdminMediaFolder, AdminMediaItem } from '@/types'
import { formatFileSize, type ProcessedImageStats, validateRawImageFile } from '@/utils/imageProcessor'
import { AdminImageEditorModal } from '@/components/admin/AdminImageEditorModal'
import {
  ADMIN_CARD_CLASS,
  AdminIcon,
  AdminNotice,
  TwoStepDeleteButton,
} from '@/components/admin/AdminUi'

function formatKb(bytes: number): string {
  if (!bytes || bytes <= 0) return '—'
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function MediaAssetCard({
  item,
  onPreview,
  onDelete,
}: {
  item: AdminMediaItem
  onPreview: (item: AdminMediaItem) => void
  onDelete: (item: AdminMediaItem) => Promise<void>
}) {
  const { copied, copy } = useCopyFeedback()

  return (
    <article className={`${ADMIN_CARD_CLASS} flex flex-col justify-between overflow-hidden`}>
      <div>
        <button
          type="button"
          onClick={() => onPreview(item)}
          aria-label={`Preview ${item.name} in full size`}
          className="group relative block aspect-[16/10] w-full overflow-hidden bg-ice text-left"
        >
          <img
            src={item.publicUrl}
            alt={item.name}
            className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.02]"
            loading="lazy"
          />
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-navy/75 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
            <AdminIcon name="eye" className="h-3 w-3" />
            Preview
          </span>
        </button>

        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex rounded-full bg-soft px-3 py-0.5 text-[11px] font-semibold text-blue">
              {item.folder}
            </span>
            <span className="text-[11px] font-medium text-slate">{formatKb(item.sizeBytes)}</span>
          </div>

          <h2 className="truncate font-display text-sm font-bold text-navy" title={item.name}>
            {item.name}
          </h2>

          <p className="text-[11px] text-slate">
            {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Uploaded asset'}
          </p>
          <p className="text-[11px] text-slate">
            Warning: Deleting removes the image from Storage and may break live pages referencing this URL.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-5 py-3.5">
        <button
          type="button"
          onClick={() => void copy(item.publicUrl)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
        >
          <AdminIcon name="copy" />
          <span>{copied ? 'Copied URL' : 'Copy URL'}</span>
        </button>

        <TwoStepDeleteButton
          label="Delete"
          ariaLabel={`Delete ${item.name} from storage`}
          onConfirm={() => onDelete(item)}
        />
      </div>
    </article>
  )
}

export default function AdminMediaPage() {
  usePageMeta('Media Library | Admin | Dexs Digital', undefined, { noIndex: true })

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<AdminMediaItem[]>([])
  const [uploadFolder, setUploadFolder] = useState<AdminMediaFolder>('projects')
  const [folderFilter, setFolderFilter] = useState<'all' | AdminMediaFolder>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [previewItem, setPreviewItem] = useState<AdminMediaItem | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)

  async function refreshMedia() {
    setLoading(true)
    try {
      const list = await listMediaFiles()
      setItems(list)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load media library.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshMedia()
  }, [])

  useEffect(() => {
    if (!previewItem) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewItem(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewItem])

  function handleFilePicked(file: File | undefined, extraNotice?: string) {
    if (!file) return
    setNotice(extraNotice ? { type: 'info', message: extraNotice } : null)
    const validationError = validateRawImageFile(file)
    if (validationError) {
      setNotice({ type: 'error', message: validationError })
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    setPendingFile(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleConfirmEditorUpload(processedFile: File, stats: ProcessedImageStats) {
    setNotice(null)
    setUploading(true)
    try {
      await uploadMediaImage(processedFile, uploadFolder)
      await refreshMedia()
      setPendingFile(null)
      setNotice({
        type: 'success',
        message: `Uploaded "${processedFile.name}" (${formatFileSize(stats.compressedBytes)}) to ${uploadFolder}/.`,
      })
    } finally {
      setUploading(false)
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const files = event.dataTransfer.files
    const dropped = files?.[0]
    if (dropped) {
      const multiNote =
        files.length > 1
          ? `${files.length} files dropped — Media Library uploads one asset per action. Opening "${dropped.name}" in the editor.`
          : undefined
      handleFilePicked(dropped, multiNote)
    }
  }

  async function handleDelete(item: AdminMediaItem) {
    setNotice(null)
    try {
      await deleteMediaByPath(item.path)
      setItems((prev) => prev.filter((x) => x.path !== item.path))
      setNotice({ type: 'success', message: `Deleted "${item.name}" from Storage.` })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete asset.' })
    }
  }

  const filtered = items.filter((item) => {
    if (folderFilter !== 'all' && item.folder !== folderFilter) return false
    if (!search.trim()) return true
    return item.name.toLowerCase().includes(search.trim().toLowerCase())
  })

  return (
    <div className="space-y-6">
      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              Supabase Storage · media bucket
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-navy">Upload New Media Asset</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Target upload folder">
            {MEDIA_FOLDERS.map((folder) => {
              const active = uploadFolder === folder
              return (
                <button
                  key={folder}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setUploadFolder(folder)}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                    active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:text-navy'
                  }`}
                >
                  {folder}/
                </button>
              )
            })}
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-7 text-center transition ${
            dragging ? 'border-blue bg-soft/35' : 'border-line bg-ice/60 hover:border-blue/50'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue shadow-sm">
            <AdminIcon name="upload" className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-navy">
              Drag &amp; drop an image into <code className="font-mono text-blue">{uploadFolder}/</code> or browse from device
            </p>
            <p className="mt-1 text-[11px] text-slate">
              JPEG, PNG, WebP, AVIF · raw up to 15 MB · Optimized WebP/JPEG
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={(e) => handleFilePicked(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center rounded-full bg-navy px-6 text-xs font-semibold text-white transition hover:bg-blue disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Browse File'}
          </button>
        </div>
      </section>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="media-search" className="sr-only">
            Search uploaded images by filename
          </label>
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
            <AdminIcon name="search" />
          </span>
          <input
            id="media-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search uploaded filename..."
            className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter media by folder">
          {(['all', ...MEDIA_FOLDERS] as const).map((tab) => {
            const active = folderFilter === tab
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => setFolderFilter(tab)}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                  active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>
      </div>

      <p className="px-1 text-xs font-medium text-slate">
        Showing <span className="font-semibold text-navy">{filtered.length}</span> of {items.length} media assets
      </p>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 text-center text-sm text-slate`}>
          No uploaded media assets match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <MediaAssetCard key={item.path} item={item} onPreview={setPreviewItem} onDelete={handleDelete} />
          ))}
        </div>
      )}
      <AdminImageEditorModal
        file={pendingFile}
        defaultAspect="free"
        onCancel={() => setPendingFile(null)}
        onConfirm={handleConfirmEditorUpload}
      />

      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full preview of ${previewItem.name}`}
            className={`${ADMIN_CARD_CLASS} flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden shadow-2xl`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-navy">{previewItem.name}</p>
                <p className="text-[11px] text-slate">
                  {previewItem.folder}/ · {formatKb(previewItem.sizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close full preview"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate hover:bg-ice hover:text-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-ice/60 p-4">
              <img
                src={previewItem.publicUrl}
                alt={previewItem.name}
                className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
