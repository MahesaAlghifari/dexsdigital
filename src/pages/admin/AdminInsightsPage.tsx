import { type FormEvent, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import {
  deleteInsight,
  duplicateInsight,
  listAllInsights,
  saveInsight,
  updateInsightStatus,
} from '@/services/adminService'
import type { AdminInsight, AdminInsightInput, ContentBlock, PublishStatus } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminDetailActionBar,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminOptionCardGroup,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
  slugifyText,
} from '@/components/admin/AdminUi'

const STATUS_FILTER_TABS: Array<'all' | PublishStatus> = ['all', 'published', 'draft', 'archived']

const STATUS_OPTIONS: Array<{ value: PublishStatus; title: string; subtitle: string }> = [
  { value: 'published', title: 'Published', subtitle: 'Live on /insights' },
  { value: 'draft', title: 'Draft', subtitle: 'Admin workspace only' },
  { value: 'archived', title: 'Archived', subtitle: 'Hidden from blog list' },
]

function emptyInsightInput(nextSort: number): AdminInsightInput {
  return {
    slug: '',
    category: 'Digital Strategy',
    publishedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
    title: '',
    excerpt: '',
    coverImageUrl: null,
    authorName: 'Dexs Editorial Team',
    authorRole: 'Strategy & Growth Team',
    readTime: '4 min read',
    bodyBlocks: [{ id: `lead-${Date.now()}`, type: 'lead', text: '' }],
    status: 'draft',
    sortOrder: nextSort,
  }
}

function toInsightInput(item: AdminInsight): AdminInsightInput {
  return {
    id: item.id,
    slug: item.slug,
    category: item.category,
    publishedDate: item.publishedDate,
    title: item.title,
    excerpt: item.excerpt,
    coverImageUrl: item.coverImageUrl,
    authorName: item.authorName || 'Dexs Editorial Team',
    authorRole: item.authorRole || 'Strategy & Growth Team',
    readTime: item.readTime || '4 min read',
    bodyBlocks: item.bodyBlocks.map((b) => ({ ...b })),
    status: item.status,
    sortOrder: item.sortOrder,
  }
}

export default function AdminInsightsPage() {
  usePageMeta('Insights | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')

  const [insights, setInsights] = useState<AdminInsight[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all')
  const [form, setForm] = useState<AdminInsightInput>(emptyInsightInput(1))
  const [baselineSnapshot, setBaselineSnapshot] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function refreshList() {
    setLoading(true)
    try {
      const list = await listAllInsights()
      setInsights(list)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load insights.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshList()
  }, [])

  const matchedInsight = idParam ? insights.find((i) => i.id === idParam) ?? null : null
  const viewMode: 'list' | 'detail' | 'edit' | 'create' =
    modeParam === 'new' && !idParam
      ? 'create'
      : matchedInsight
        ? modeParam === 'edit'
          ? 'edit'
          : 'detail'
        : 'list'

  const isDirty =
    (viewMode === 'edit' || viewMode === 'create') &&
    baselineSnapshot !== '' &&
    JSON.stringify(form) !== baselineSnapshot

  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (!loading && idParam && !matchedInsight) {
      setSearchParams({}, { replace: true })
    }
  }, [loading, idParam, matchedInsight, setSearchParams])

  // Keep draft synced to canonical insight whenever navigating or cancelling back/forward
  useEffect(() => {
    if (matchedInsight) {
      const nextForm = toInsightInput(matchedInsight)
      setForm(nextForm)
      setBaselineSnapshot(JSON.stringify(nextForm))
    } else if (modeParam === 'new') {
      const fresh = emptyInsightInput(insights.length + 1)
      setForm(fresh)
      setBaselineSnapshot(JSON.stringify(fresh))
    } else {
      setBaselineSnapshot('')
    }
  }, [matchedInsight, modeParam, insights.length])

  function openDetail(id: string) {
    setNotice(null)
    setSearchParams({ id })
  }

  function openEdit(item: AdminInsight) {
    const nextForm = toInsightInput(item)
    setNotice(null)
    setForm(nextForm)
    setBaselineSnapshot(JSON.stringify(nextForm))
    setSearchParams({ id: item.id, mode: 'edit' })
  }

  function openNew() {
    const fresh = emptyInsightInput(insights.length + 1)
    setNotice(null)
    setForm(fresh)
    setBaselineSnapshot(JSON.stringify(fresh))
    setSearchParams({ mode: 'new' })
  }

  function goBackToList() {
    setNotice(null)
    setSearchParams({})
  }

  function handleCancelForm() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      if (viewMode === 'edit' && matchedInsight) {
        const nextForm = toInsightInput(matchedInsight)
        setForm(nextForm)
        setBaselineSnapshot(JSON.stringify(nextForm))
        setSearchParams({ id: matchedInsight.id })
      } else {
        const fresh = emptyInsightInput(insights.length + 1)
        setForm(fresh)
        setBaselineSnapshot('')
        setSearchParams({})
      }
    })
  }

  function addBlock(type: ContentBlock['type']) {
    const id = `${type}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    const block: ContentBlock =
      type === 'heading' ? { id, type: 'heading', level: 2, text: '' } : { id, type, text: '' }
    setForm((prev) => ({ ...prev, bodyBlocks: [...prev.bodyBlocks, block] }))
  }

  function updateBlock(index: number, patch: Partial<ContentBlock>) {
    setForm((prev) => ({
      ...prev,
      bodyBlocks: prev.bodyBlocks.map((b, i) => (i === index ? ({ ...b, ...patch } as ContentBlock) : b)),
    }))
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= form.bodyBlocks.length) return
    setForm((prev) => {
      const copy = [...prev.bodyBlocks]
      const [item] = copy.splice(index, 1)
      copy.splice(target, 0, item)
      return { ...prev, bodyBlocks: copy }
    })
  }

  function removeBlock(index: number) {
    setForm((prev) => ({ ...prev, bodyBlocks: prev.bodyBlocks.filter((_, i) => i !== index) }))
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    if (!form.title.trim() || !form.slug.trim()) {
      setNotice({ type: 'error', message: 'Article Title and Slug are required.' })
      return
    }

    setSaving(true)
    try {
      const saved = await saveInsight(form)
      const list = await listAllInsights()
      const nextForm = toInsightInput(saved)
      setInsights(list)
      setForm(nextForm)
      setBaselineSnapshot(JSON.stringify(nextForm))
      setNotice({ type: 'success', message: `Saved "${saved.title}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ id: saved.id }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save insight.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleStatus(item: AdminInsight) {
    const nextStatus: PublishStatus = item.status === 'published' ? 'draft' : 'published'
    setActionBusy(true)
    setNotice(null)
    try {
      const updated = await updateInsightStatus(item.id, nextStatus)
      const list = await listAllInsights()
      setInsights(list)
      setNotice({
        type: 'success',
        message: `"${updated.title}" moved to ${updated.status}.`,
      })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update status.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDuplicate(insightId: string) {
    setActionBusy(true)
    setNotice(null)
    try {
      const copy = await duplicateInsight(insightId)
      const list = await listAllInsights()
      setInsights(list)
      setNotice({ type: 'success', message: `Duplicated as "${copy.title}" (draft).` })
      setSearchParams({ id: copy.id })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to duplicate insight.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDelete(insightId: string, insightTitle: string) {
    setNotice(null)
    try {
      await deleteInsight(insightId)
      const list = await listAllInsights()
      setInsights(list)
      setBaselineSnapshot('')
      setNotice({ type: 'success', message: `Deleted "${insightTitle}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({}))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete insight.' })
    }
  }

  const filteredInsights = insights.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
  })

  if (loading && viewMode === 'list') {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-16 rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    )
  }

  // STAGE 1: LIST VIEW
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between`}>
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <label htmlFor="insights-search" className="sr-only">
                Search insights by title or category
              </label>
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
                <AdminIcon name="search" />
              </span>
              <input
                id="insights-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or category..."
                className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter insights by status">
              {STATUS_FILTER_TABS.map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(tab)}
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

          <button type="button" onClick={openNew} className={`${ADMIN_PILL_BTN_PRIMARY} shrink-0`}>
            + New Insight
          </button>
        </div>

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <p className="px-1 text-xs font-medium text-slate">
          Showing <span className="font-semibold text-navy">{filteredInsights.length}</span> of {insights.length} articles
        </p>

        {filteredInsights.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-slate`}>No matching insights found.</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredInsights.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openDetail(item.id)}
                className={`${ADMIN_CARD_CLASS} group flex flex-col overflow-hidden p-4 text-left transition hover:border-blue/40 hover:shadow-md`}
              >
                <div className="relative h-44 w-full overflow-hidden rounded-xl bg-navy">
                  {item.coverImageUrl ? (
                    <img
                      src={resolveMediaUrl(item.coverImageUrl)}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy via-navy to-blue/70">
                      <span className="h-24 w-24 rounded-full border-[18px] border-blue shadow-lg" />
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-blue">
                      {item.category} · {item.publishedDate}
                    </span>
                    <AdminStatusBadge status={item.status} />
                  </div>

                  <h2 className="mt-3 line-clamp-2 font-display text-lg font-bold text-navy group-hover:text-blue">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-[1.6] text-slate">{item.excerpt}</p>

                  <p className="mt-auto pt-4 text-[11px] font-medium text-slate">
                    #{item.sortOrder} · {item.authorName} · {item.readTime}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // STAGE 2: READ-ONLY DETAIL VIEW
  if (viewMode === 'detail' && matchedInsight) {
    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="Back to Insights"
          onBack={goBackToList}
          onEdit={() => openEdit(matchedInsight)}
          editLabel="Edit Insight"
          editAriaLabel={`Edit ${matchedInsight.title}`}
          deleteLabel="Delete"
          deleteAriaLabel={`Delete ${matchedInsight.title}`}
          onDelete={() => handleDelete(matchedInsight.id, matchedInsight.title)}
          extraActions={
            <>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleToggleStatus(matchedInsight)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <span>{matchedInsight.status === 'published' ? 'Move to Draft' : 'Publish'}</span>
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleDuplicate(matchedInsight.id)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <AdminIcon name="copy" />
                <span>Duplicate</span>
              </button>
              {matchedInsight.status === 'published' && (
                <Link
                  to={`/insights/${matchedInsight.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>View Live ↗</span>
                </Link>
              )}
            </>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <article className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          {matchedInsight.coverImageUrl ? (
            <div className="h-56 w-full sm:h-72">
              <img
                src={resolveMediaUrl(matchedInsight.coverImageUrl)}
                alt={matchedInsight.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-44 items-center justify-center bg-gradient-to-br from-navy via-navy to-blue/70">
              <span className="h-24 w-24 rounded-full border-[18px] border-blue shadow-lg" />
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <AdminStatusBadge status={matchedInsight.status} />
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-semibold text-blue">
                {matchedInsight.category}
              </span>
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                {matchedInsight.publishedDate}
              </span>
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-navy">
                {matchedInsight.readTime}
              </span>
              <span className="font-mono text-[11px] text-slate">/insights/{matchedInsight.slug}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate">
              <span className="font-semibold text-navy">{matchedInsight.authorName}</span>
              <span>·</span>
              <span>{matchedInsight.authorRole}</span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">{matchedInsight.title}</h2>
              <p className="mt-2.5 max-w-3xl text-base leading-[1.65] text-slate">{matchedInsight.excerpt}</p>
            </div>

            <div className="space-y-5 border-t border-line/70 pt-6">
              {matchedInsight.bodyBlocks.map((block) => {
                if (block.type === 'lead') {
                  return (
                    <p key={block.id} className="text-lg font-medium leading-[1.6] text-navy">
                      {block.text}
                    </p>
                  )
                }
                if (block.type === 'heading') {
                  return (
                    <h3
                      key={block.id}
                      className={`pt-3 font-display font-bold text-navy ${block.level === 3 ? 'text-lg' : 'text-xl'}`}
                    >
                      {block.text}
                    </h3>
                  )
                }
                if (block.type === 'quote') {
                  return (
                    <blockquote
                      key={block.id}
                      className="rounded-r-2xl border-l-[3px] border-blue bg-ice/60 px-6 py-4 font-display text-lg font-semibold text-navy"
                    >
                      {block.text}
                    </blockquote>
                  )
                }
                return (
                  <p key={block.id} className="text-sm leading-[1.7] text-slate">
                    {block.text}
                  </p>
                )
              })}
            </div>
          </div>
        </article>
      </div>
    )
  }

  // STAGE 3: CREATE / EDIT VIEW
  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>{viewMode === 'edit' ? 'Cancel & Back to Detail' : 'Cancel'}</span>
        </button>

        <span className="text-xs font-semibold text-slate">
          {viewMode === 'edit' ? `Editing: ${matchedInsight?.title ?? form.title}` : 'Creating New Insight'}
        </span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} />}

      <form onSubmit={handleSave} className={`${ADMIN_CARD_CLASS} space-y-8 p-6 sm:p-8`}>
        <div className="border-b border-line/70 pb-5">
          <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">
            {form.id ? 'Edit Article' : 'Create New Insight'}
          </h2>
          <p className="mt-0.5 text-xs text-slate">Upload cover visual, configure metadata, and compose editorial blocks.</p>
        </div>

        {/* Enfso 2-Column Upload + Live Preview */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <AdminImageField
            id="ins-cover"
            label="Upload Cover Image"
            value={form.coverImageUrl}
            folder="insights"
            defaultMockupStyle="none"
            onChange={(url) => setForm((p) => ({ ...p, coverImageUrl: url }))}
          />

          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-navy">Preview Card</span>
            <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-sm">
              <div className="relative h-44 overflow-hidden rounded-xl bg-gradient-to-br from-blue via-soft to-violet/40">
                {form.coverImageUrl ? (
                  <img
                    src={resolveMediaUrl(form.coverImageUrl)}
                    alt={form.title || 'Article preview'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-navy">
                    <span className="h-24 w-24 rounded-full border-[18px] border-blue shadow-lg" />
                  </div>
                )}
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-blue">
                    {form.category || 'Category'} · {form.readTime || '4 min read'}
                  </span>
                  <AdminStatusBadge status={form.status} />
                </div>
                <p className="line-clamp-2 font-display text-base font-bold text-navy">
                  {form.title || 'Untitled Insight Article'}
                </p>
                <p className="line-clamp-2 text-xs text-slate">
                  {form.excerpt || 'Article excerpt preview will appear here.'}
                </p>
                <p className="pt-1 text-[11px] text-slate">
                  {form.authorName || 'Dexs Editorial Team'} · {form.publishedDate || 'Date'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line/70 pt-6">
          <AdminOptionCardGroup
            label="Publish Status"
            options={STATUS_OPTIONS}
            value={form.status}
            onChange={(status) => setForm((p) => ({ ...p, status }))}
            columns={3}
          />
        </div>

        <div className="space-y-4 border-t border-line/70 pt-6">
          <h3 className="font-display text-base font-bold text-navy">Article Details</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label htmlFor="ins-title" className="text-xs font-semibold text-navy">
                Title
              </label>
              <input
                id="ins-title"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-slug" className="text-xs font-semibold text-navy">
                Slug
              </label>
              <div className="flex gap-2">
                <input
                  id="ins-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, slug: slugifyText(p.title) }))}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  Auto
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-cat" className="text-xs font-semibold text-navy">
                Category
              </label>
              <input
                id="ins-cat"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-date" className="text-xs font-semibold text-navy">
                Published Date Label
              </label>
              <input
                id="ins-date"
                required
                value={form.publishedDate}
                onChange={(e) => setForm((p) => ({ ...p, publishedDate: e.target.value }))}
                placeholder="06 May 2025"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-sort" className="text-xs font-semibold text-navy">
                Sort Order
              </label>
              <input
                id="ins-sort"
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-author-name" className="text-xs font-semibold text-navy">
                Author Name
              </label>
              <input
                id="ins-author-name"
                value={form.authorName ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))}
                placeholder="Dexs Editorial Team"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-author-role" className="text-xs font-semibold text-navy">
                Author Role
              </label>
              <input
                id="ins-author-role"
                value={form.authorRole ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, authorRole: e.target.value }))}
                placeholder="Strategy & Growth Team"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="ins-read-time" className="text-xs font-semibold text-navy">
                Read Time
              </label>
              <input
                id="ins-read-time"
                value={form.readTime ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                placeholder="4 min read"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-2 sm:col-span-2">
              <label htmlFor="ins-excerpt" className="text-xs font-semibold text-navy">
                Excerpt
              </label>
              <textarea
                id="ins-excerpt"
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>
        </div>

        {/* Body Blocks Builder */}
        <div className="space-y-4 border-t border-line/70 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-navy">Article Body Blocks</h3>
              <p className="text-xs text-slate">Compose structured editorial blocks (`lead`, `heading`, `paragraph`, `quote`).</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['lead', 'heading', 'paragraph', 'quote'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addBlock(type)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-xs font-semibold capitalize text-navy transition hover:border-navy"
                >
                  + {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {form.bodyBlocks.map((block, idx) => (
              <div key={block.id} className="space-y-3 rounded-2xl border border-line/50 bg-ice/65 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-soft font-display text-xs font-bold text-blue">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold capitalize text-navy">{block.type}</span>
                    {block.type === 'heading' && (
                      <select
                        aria-label="Heading level"
                        value={block.level}
                        onChange={(e) => updateBlock(idx, { level: Number(e.target.value) as 2 | 3 })}
                        className="min-h-11 rounded-xl border border-line bg-white px-3 text-base lg:text-xs"
                      >
                        <option value={2}>H2</option>
                        <option value={3}>H3</option>
                      </select>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move block ${idx + 1} up`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === form.bodyBlocks.length - 1}
                      aria-label={`Move block ${idx + 1} down`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(idx)}
                      className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <textarea
                  aria-label={`Block ${idx + 1} text`}
                  rows={block.type === 'heading' ? 1 : 3}
                  value={block.text}
                  onChange={(e) => updateBlock(idx, { text: e.target.value })}
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-6">
          <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
            Cancel
          </button>

          <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
            <span>{saving ? 'Saving Insight...' : 'Save Insight'}</span>
            <ArrowIcon />
          </button>
        </div>
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />
    </div>
  )
}
