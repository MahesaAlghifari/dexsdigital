import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { listAllInsights, listAllProjects, listLeads } from '@/services/adminService'
import { ADMIN_CARD_CLASS, AdminIcon, type AdminIconName } from './AdminUi'

interface PaletteItem {
  id: string
  title: string
  subtitle: string
  group: string
  icon: AdminIconName
  to: string
}

const STATIC_ENTRIES: PaletteItem[] = [
  { id: 'nav-overview', title: 'Overview', subtitle: 'Dashboard stats, pipeline & drafts', group: 'Navigation', icon: 'overview', to: '/admin' },
  { id: 'nav-leads', title: 'Leads & Inquiries', subtitle: 'Client submissions & CSV/PDF export', group: 'Navigation', icon: 'leads', to: '/admin/leads' },
  { id: 'nav-projects', title: 'Projects', subtitle: 'Portfolio work & case studies', group: 'Navigation', icon: 'projects', to: '/admin/projects' },
  { id: 'nav-insights', title: 'Insights', subtitle: 'Editorial articles & blocks', group: 'Navigation', icon: 'insights', to: '/admin/insights' },
  { id: 'nav-pages', title: 'Page Content', subtitle: 'Headlines, offerings & page sections', group: 'Navigation', icon: 'pages', to: '/admin/pages' },
  { id: 'nav-media', title: 'Media Library', subtitle: 'Supabase Storage image assets', group: 'Navigation', icon: 'media', to: '/admin/media' },
  { id: 'nav-settings', title: 'Site Settings', subtitle: 'Brand, navigation links & SEO', group: 'System', icon: 'settings', to: '/admin/settings' },
  { id: 'page-home', title: 'Page: Home', subtitle: 'Landing hero, principles & steps (/)', group: 'Pages', icon: 'pages', to: '/admin/pages?slug=home' },
  { id: 'page-services', title: 'Page: Services', subtitle: 'Offerings & connected growth (/services)', group: 'Pages', icon: 'pages', to: '/admin/pages?slug=services' },
  { id: 'page-about', title: 'Page: About', subtitle: 'Identity, mission & philosophy (/about)', group: 'Pages', icon: 'pages', to: '/admin/pages?slug=about' },
  { id: 'page-contact', title: 'Page: Contact', subtitle: 'Inquiry copy & dropdown options (/contact)', group: 'Pages', icon: 'pages', to: '/admin/pages?slug=contact' },
]

export function AdminCommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [dynamicItems, setDynamicItems] = useState<PaletteItem[]>([])
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 10)
    let active = true
    setLoading(true)

    Promise.all([listAllProjects(), listAllInsights(), listLeads('all')])
      .then(([projects, insights, leads]) => {
        if (!active) return
        const next: PaletteItem[] = [
          ...projects.map((p) => ({
            id: `proj-${p.id}`,
            title: p.name,
            subtitle: `${p.category} · ${p.status}`,
            group: 'Projects',
            icon: 'projects' as const,
            to: `/admin/projects?id=${p.id}`,
          })),
          ...insights.map((a) => ({
            id: `ins-${a.id}`,
            title: a.title,
            subtitle: `${a.category} · ${a.status}`,
            group: 'Insights',
            icon: 'insights' as const,
            to: `/admin/insights?id=${a.id}`,
          })),
          ...leads.slice(0, 20).map((l) => ({
            id: `lead-${l.id}`,
            title: `${l.company} — ${l.name}`,
            subtitle: `${l.service} · ${l.status}`,
            group: 'Leads',
            icon: 'leads' as const,
            to: `/admin/leads?id=${l.id}`,
          })),
        ]
        setDynamicItems(next)
      })
      .catch(() => {
        if (active) setDynamicItems([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      window.clearTimeout(focusTimer)
    }
  }, [open])

  const results = useMemo(() => {
    const all = [...STATIC_ENTRIES, ...dynamicItems]
    const q = query.trim().toLowerCase()
    if (!q) return all.slice(0, 14)
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q),
      )
      .slice(0, 16)
  }, [dynamicItems, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  function selectItem(item: PaletteItem | undefined) {
    if (!item) return
    onClose()
    navigate(item.to)
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-navy/40 px-4 pt-16 sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick search command palette"
        className={`${ADMIN_CARD_CLASS} w-full max-w-xl overflow-hidden shadow-2xl`}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onClose()
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length))
          } else if (e.key === 'Enter') {
            e.preventDefault()
            selectItem(results[activeIndex])
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-line/70 px-4 py-3">
          <AdminIcon name="search" className="h-4 w-4 text-blue" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to project, insight, lead, page, or setting..."
            aria-label="Quick search admin items"
            className="min-h-11 flex-1 bg-transparent text-base text-navy outline-none lg:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate hover:bg-ice hover:text-navy"
          >
            <AdminIcon name="close" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2.5">
          {loading && dynamicItems.length === 0 && (
            <p className="px-3 py-2 text-xs text-slate">Loading workspace records...</p>
          )}

          {results.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate">No matching items found.</p>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectItem(item)}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      isSelected ? 'bg-soft text-navy' : 'hover:bg-ice/70'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isSelected ? 'bg-white text-blue' : 'bg-ice text-slate'
                        }`}
                      >
                        <AdminIcon name={item.icon} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy">{item.title}</p>
                        <p className="truncate text-xs text-slate">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate">
                      {item.group}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line/60 bg-ice/50 px-4 py-2 text-[11px] text-slate">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  )
}
