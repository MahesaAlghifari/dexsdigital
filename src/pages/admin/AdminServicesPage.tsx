import { type FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SERVICES_OVERVIEW, SERVICES_PLANS_DEFAULT } from '@/data/services'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { getAdminPageContent, savePageContent } from '@/services/adminService'
import type { ServicePlanHighlight, ServicePlanItem, ServicesOverviewData } from '@/types'
import { normalizeServicesData } from '@/utils/contentNormalization'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  DetailBadgeList,
  DetailField,
  DetailSectionCard,
  FieldInput,
  LinesEditor,
} from '@/components/admin/AdminPageFieldUi'
import {
  ADMIN_CARD_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminDetailActionBar,
  AdminIcon,
  AdminNotice,
  AdminUnsavedChangesDialog,
  getStableObjectKey,
  preserveObjectKey,
} from '@/components/admin/AdminUi'

type ServiceCategory = 'web' | 'marketing'

interface PackagesState {
  plansByCategory: Record<ServiceCategory, ServicePlanItem[]>
  planHighlightsByCategory: Record<ServiceCategory, ServicePlanHighlight[]>
  planDisclaimerByCategory: Record<ServiceCategory, string>
  planShowPriceByCategory: Record<ServiceCategory, boolean>
}

function extractPackagesState(raw: ServicesOverviewData): PackagesState {
  const normalized = normalizeServicesData(raw, SERVICES_OVERVIEW)
  return {
    plansByCategory: {
      web: Array.isArray(normalized.plansByCategory?.web)
        ? normalized.plansByCategory.web
        : SERVICES_PLANS_DEFAULT.web,
      marketing: Array.isArray(normalized.plansByCategory?.marketing)
        ? normalized.plansByCategory.marketing
        : SERVICES_PLANS_DEFAULT.marketing,
    },
    planHighlightsByCategory: {
      web: normalized.planHighlightsByCategory?.web ?? SERVICES_OVERVIEW.planHighlightsByCategory?.web ?? [],
      marketing:
        normalized.planHighlightsByCategory?.marketing ??
        SERVICES_OVERVIEW.planHighlightsByCategory?.marketing ??
        [],
    },
    planDisclaimerByCategory: {
      web: normalized.planDisclaimerByCategory?.web ?? '',
      marketing: normalized.planDisclaimerByCategory?.marketing ?? '',
    },
    planShowPriceByCategory: {
      web: normalized.planShowPriceByCategory?.web !== false,
      marketing: normalized.planShowPriceByCategory?.marketing !== false,
    },
  }
}

function clonePackages(state: PackagesState): PackagesState {
  return JSON.parse(JSON.stringify(state)) as PackagesState
}

function formatUpdatedAt(iso?: string | null): string {
  if (!iso) return 'Data bawaan'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Data bawaan'
  return `Diperbarui ${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
}

function createEmptyPlan(cat: ServiceCategory, index: number): ServicePlanItem {
  return {
    name: `PAKET BARU ${index + 1}`,
    cadence: cat === 'web' ? 'CUSTOM HALAMAN' : 'KAMPANYE BULANAN',
    summary: 'Cocok untuk kebutuhan bisnis yang sedang bertumbuh.',
    price: cat === 'web' ? 'Rp 2.500.000' : 'Rp 3.500.000 / bulan',
    showPrice: true,
    highlightBadge: '',
    techBadge: cat === 'web' ? 'Koding Kustom' : 'Meta & Google Ads',
    featuresHeading: 'Fitur yang Didapat:',
    features: ['Konsultasi strategi awal', 'Laporan & evaluasi berkala'],
    to: cat === 'web' ? '/contact?service=Web+Development' : '/contact?service=Performance+Marketing',
    featured: false,
  }
}

function CategorySwitchBar({
  value,
  counts,
  onChange,
}: {
  value: ServiceCategory
  counts: { web: number; marketing: number }
  onChange: (next: ServiceCategory) => void
}) {
  return (
    <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih kategori paket layanan">
        <button
          type="button"
          role="tab"
          aria-selected={value === 'web'}
          onClick={() => onChange('web')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold transition ${
            value === 'web' ? 'bg-navy text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
          }`}
        >
          <span>Pembuatan Website</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              value === 'web' ? 'bg-white/20 text-white' : 'bg-white text-navy'
            }`}
          >
            {counts.web} paket
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={value === 'marketing'}
          onClick={() => onChange('marketing')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold transition ${
            value === 'marketing' ? 'bg-navy text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
          }`}
        >
          <span>Iklan Berbayar</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              value === 'marketing' ? 'bg-white/20 text-white' : 'bg-white text-navy'
            }`}
          >
            {counts.marketing} paket
          </span>
        </button>
      </div>

      <Link
        to="/admin/pages?slug=services"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-xs font-semibold text-blue transition hover:border-blue hover:bg-soft/30"
      >
        <span>Edit Teks Umum Services</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function ReadOnlyPackagesView({
  state,
  cat,
  onCategoryChange,
}: {
  state: PackagesState
  cat: ServiceCategory
  onCategoryChange: (next: ServiceCategory) => void
}) {
  const plans = state.plansByCategory[cat]
  const highlights = state.planHighlightsByCategory[cat]
  const disclaimer = state.planDisclaimerByCategory[cat]
  const showCategoryPrice = state.planShowPriceByCategory[cat] !== false

  return (
    <div className="space-y-6">
      <CategorySwitchBar
        value={cat}
        counts={{ web: state.plansByCategory.web.length, marketing: state.plansByCategory.marketing.length }}
        onChange={onCategoryChange}
      />

      <DetailSectionCard
        badge={cat === 'web' ? 'Pembuatan Website' : 'Iklan Berbayar'}
        title="Keunggulan Atas &amp; Daftar Kartu Paket"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              showCategoryPrice ? 'bg-emerald-50 text-emerald-700' : 'bg-ice text-slate'
            }`}
          >
            {showCategoryPrice ? 'Harga: Tampil di Website' : 'Harga: Disembunyikan'}
          </span>
          <span className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-semibold text-navy">
            {plans.length} Kartu Paket
          </span>
        </div>

        {highlights.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((hl, idx) => (
              <div key={`${hl.title}-${idx}`} className="rounded-xl bg-ice/70 p-3.5">
                <p className="text-xs font-bold text-navy">{hl.title}</p>
                <p className="mt-1 text-[11px] text-slate">{hl.subtitle}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {plans.map((plan, idx) => (
            <div key={`${plan.name}-${idx}`} className="space-y-2.5 rounded-xl border border-line/50 bg-ice/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-blue uppercase">{plan.cadence}</span>
                <div className="flex items-center gap-1.5">
                  {plan.highlightBadge && (
                    <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">
                      {plan.highlightBadge}
                    </span>
                  )}
                  {plan.featured && (
                    <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-blue">Unggulan</span>
                  )}
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-navy">{plan.name}</h3>
              {plan.price && (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-extrabold text-blue">{plan.price}</p>
                  {(!showCategoryPrice || plan.showPrice === false) && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate">
                      Disembunyikan
                    </span>
                  )}
                </div>
              )}
              {plan.techBadge && <p className="text-[11px] font-semibold text-navy">{plan.techBadge}</p>}
              <p className="text-xs text-slate">{plan.summary}</p>
              <DetailBadgeList label={plan.featuresHeading || 'Fitur'} items={plan.features} />
              <DetailField label="Tujuan CTA" value={plan.to} />
            </div>
          ))}
        </div>

        {disclaimer && <DetailField label="Catatan Kaki Paket" value={disclaimer} />}
      </DetailSectionCard>
    </div>
  )
}

export default function AdminServicesPage() {
  usePageMeta('Paket Layanan | Admin | Dexs Digital', undefined, { noIndex: true })

  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [savedState, setSavedState] = useState<PackagesState>(() => extractPackagesState(SERVICES_OVERVIEW))
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [draftState, setDraftState] = useState<PackagesState>(() => extractPackagesState(SERVICES_OVERVIEW))
  const [hydratedEdit, setHydratedEdit] = useState(false)
  const [cat, setCat] = useState<ServiceCategory>('web')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info' | 'warning'; message: string } | null>(null)

  const rawModeParam = searchParams.get('mode')
  const isEditing = rawModeParam === 'edit'
  const isDirty = Boolean(
    isEditing &&
      !loading &&
      hydratedEdit &&
      JSON.stringify(draftState) !== JSON.stringify(savedState),
  )
  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (rawModeParam && rawModeParam !== 'edit') {
      setSearchParams({}, { replace: true })
    }
  }, [rawModeParam, setSearchParams])

  useEffect(() => {
    let active = true
    getAdminPageContent('services')
      .then((record) => {
        if (!active) return
        const resolved = extractPackagesState(
          (record?.data as unknown as ServicesOverviewData | undefined) ?? SERVICES_OVERVIEW,
        )
        setSavedState(resolved)
        setUpdatedAt(record?.updatedAt ?? null)
        setDraftState(clonePackages(resolved))
      })
      .catch((err) => {
        if (active) setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal memuat paket layanan.' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isEditing) {
      setHydratedEdit(false)
      return
    }
    if (!hydratedEdit && !loading) {
      setDraftState(clonePackages(savedState))
      setHydratedEdit(true)
    }
  }, [isEditing, hydratedEdit, loading, savedState])

  function openEdit() {
    setDraftState(clonePackages(savedState))
    setHydratedEdit(true)
    setNotice(null)
    setSearchParams({ mode: 'edit' })
  }

  function handleCancelEdit() {
    unsavedGuard.confirmOrRun(() => {
      setDraftState(clonePackages(savedState))
      setHydratedEdit(false)
      setNotice(null)
      setSearchParams({})
    })
  }

  const activePlans = draftState.plansByCategory[cat]
  const activeHighlights = draftState.planHighlightsByCategory[cat]
  const activeDisclaimer = draftState.planDisclaimerByCategory[cat]
  const activeCategoryShowPrice = draftState.planShowPriceByCategory[cat] !== false

  function updateShowPriceByCategory(show: boolean) {
    setDraftState((prev) => ({
      ...prev,
      planShowPriceByCategory: { ...prev.planShowPriceByCategory, [cat]: show },
    }))
  }

  function updateHighlight(hlIdx: number, patch: Partial<ServicePlanHighlight>) {
    setDraftState((prev) => ({
      ...prev,
      planHighlightsByCategory: {
        ...prev.planHighlightsByCategory,
        [cat]: prev.planHighlightsByCategory[cat].map((item, idx) =>
          idx === hlIdx ? preserveObjectKey(item, { ...item, ...patch }) : item,
        ),
      },
    }))
  }

  function addHighlight() {
    setDraftState((prev) => ({
      ...prev,
      planHighlightsByCategory: {
        ...prev.planHighlightsByCategory,
        [cat]: [...prev.planHighlightsByCategory[cat], { title: 'Keunggulan Baru', subtitle: 'Keterangan singkat' }],
      },
    }))
  }

  function removeHighlight(hlIdx: number) {
    setDraftState((prev) => ({
      ...prev,
      planHighlightsByCategory: {
        ...prev.planHighlightsByCategory,
        [cat]: prev.planHighlightsByCategory[cat].filter((_, idx) => idx !== hlIdx),
      },
    }))
    setNotice({
      type: 'info',
      message: 'Highlight dihapus dari draf. Klik "Simpan Perubahan" untuk menerapkan ke website.',
    })
  }

  function updatePlan(planIdx: number, patch: Partial<ServicePlanItem>) {
    setDraftState((prev) => ({
      ...prev,
      plansByCategory: {
        ...prev.plansByCategory,
        [cat]: prev.plansByCategory[cat].map((item, idx) =>
          idx === planIdx ? preserveObjectKey(item, { ...item, ...patch }) : item,
        ),
      },
    }))
  }

  function addPlan() {
    setDraftState((prev) => ({
      ...prev,
      plansByCategory: {
        ...prev.plansByCategory,
        [cat]: [...prev.plansByCategory[cat], createEmptyPlan(cat, prev.plansByCategory[cat].length)],
      },
    }))
  }

  function movePlan(planIdx: number, direction: -1 | 1) {
    setDraftState((prev) => {
      const list = [...prev.plansByCategory[cat]]
      const target = planIdx + direction
      if (target < 0 || target >= list.length) return prev
      const [moved] = list.splice(planIdx, 1)
      list.splice(target, 0, moved)
      return {
        ...prev,
        plansByCategory: {
          ...prev.plansByCategory,
          [cat]: list,
        },
      }
    })
  }

  function removePlan(planIdx: number) {
    const removedName = draftState.plansByCategory[cat][planIdx]?.name?.trim() || `Paket 0${planIdx + 1}`
    setDraftState((prev) => ({
      ...prev,
      plansByCategory: {
        ...prev.plansByCategory,
        [cat]: prev.plansByCategory[cat].filter((_, idx) => idx !== planIdx),
      },
    }))
    setNotice({
      type: 'info',
      message: `Paket "${removedName}" dihapus dari draf. Klik "Simpan Perubahan" agar terhapus permanen di website.`,
    })
  }

  function updateDisclaimer(nextText: string) {
    setDraftState((prev) => ({
      ...prev,
      planDisclaimerByCategory: {
        ...prev.planDisclaimerByCategory,
        [cat]: nextText,
      },
    }))
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    setSaving(true)
    try {
      const latestRecord = await getAdminPageContent('services')
      const latestData = normalizeServicesData(
        (latestRecord?.data as unknown as ServicesOverviewData | undefined) ?? SERVICES_OVERVIEW,
        SERVICES_OVERVIEW,
      )
      const mergedPayload: ServicesOverviewData = {
        ...latestData,
        packagesManaged: true,
        plansByCategory: draftState.plansByCategory,
        planHighlightsByCategory: draftState.planHighlightsByCategory,
        planDisclaimerByCategory: draftState.planDisclaimerByCategory,
        planShowPriceByCategory: draftState.planShowPriceByCategory,
      }

      const saved = await savePageContent('services', mergedPayload as unknown as Record<string, unknown>)
      const nextResolved = extractPackagesState(saved.data as unknown as ServicesOverviewData)
      setSavedState(nextResolved)
      setUpdatedAt(saved.updatedAt)
      setDraftState(clonePackages(nextResolved))
      setHydratedEdit(false)
      setNotice({ type: 'success', message: 'Perubahan Kartu Paket Layanan berhasil disimpan.' })
      unsavedGuard.runWithoutGuard(() => setSearchParams({}))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal menyimpan Kartu Paket Layanan.' })
    } finally {
      setSaving(false)
    }
  }

  if (!isEditing) {
    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="Page Content"
          onBack={() => navigate('/admin/pages')}
          editLabel="Edit Paket Layanan"
          editAriaLabel="Edit Kartu Paket Layanan"
          onEdit={openEdit}
          extraActions={
            <Link
              to="/services"
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <AdminIcon name="eye" />
              <span>Lihat di Website</span>
            </Link>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-6 sm:px-8`}>
          <div>
            <h1 className="font-display text-2xl font-bold text-navy">Paket Layanan &amp; Harga</h1>
            <p className="mt-1 text-xs text-slate">Atur paket Web Development &amp; Iklan Berbayar tanpa mengubah teks pengantar halaman.</p>
          </div>
          <span className="text-xs text-slate">{formatUpdatedAt(updatedAt)}</span>
        </div>

        {loading ? (
          <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
        ) : (
          <ReadOnlyPackagesView state={savedState} cat={cat} onCategoryChange={setCat} />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            <AdminIcon name="back" />
            <span>Batal</span>
          </button>
          <div>
            <p className="text-xs text-slate">Edit Paket Layanan</p>
            <p className="font-display text-base font-bold text-navy">
              {cat === 'web' ? 'Pembuatan Website' : 'Iklan Berbayar'}
            </p>
          </div>
        </div>

        <Link to="/services" target="_blank" rel="noopener noreferrer" className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="eye" />
          <span>Pratinjau /services</span>
        </Link>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      {isDirty && (
        <AdminNotice
          type="warning"
          message="Ada perubahan draf yang belum disimpan. Jangan refresh atau tutup halaman sebelum klik 'Simpan Perubahan'."
        />
      )}

      <CategorySwitchBar
        value={cat}
        counts={{
          web: draftState.plansByCategory.web.length,
          marketing: draftState.plansByCategory.marketing.length,
        }}
        onChange={setCat}
      />

      <form onSubmit={handleSave} className="space-y-6">
        <section className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`}>
          {/* Header Harga + Tombol Tambah Paket langsung terlihat */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-lg font-bold text-navy">
                Paket {cat === 'web' ? 'Pembuatan Website' : 'Iklan Berbayar'}
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-ice/80 px-3.5 py-1.5 text-xs font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={activeCategoryShowPrice}
                  onChange={(e) => updateShowPriceByCategory(e.target.checked)}
                  className="h-4 w-4 accent-blue"
                />
                <span>Tampilkan Harga di Website</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeHighlights.length < 4 && (
                <button type="button" onClick={addHighlight} className={ADMIN_PILL_BTN_SECONDARY}>
                  + Tambah Keunggulan
                </button>
              )}
              <button type="button" onClick={addPlan} className={ADMIN_PILL_BTN_SECONDARY}>
                + Tambah Paket Baru
              </button>
              <button type="submit" disabled={saving} className={ADMIN_PILL_BTN_PRIMARY}>
                <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                <ArrowIcon />
              </button>
            </div>
          </div>

          {/* 4 Keunggulan Atas (Menyatu di atas kartu paket) */}
          {activeHighlights.length > 0 && (
            <div className="space-y-3 border-b border-line/70 pb-6">
              <p className="text-xs font-bold text-navy">4 Keunggulan Atas (Top Highlights Bar)</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {activeHighlights.map((hl, hlIdx) => (
                  <div
                    key={getStableObjectKey(hl, `${cat}-hl`)}
                    className="space-y-2 rounded-xl border border-line/50 bg-ice/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-blue">#{hlIdx + 1}</span>
                      {activeHighlights.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHighlight(hlIdx)}
                          className="text-[11px] font-semibold text-danger hover:underline"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <FieldInput
                      id={`svc-hl-t-${cat}-${hlIdx}`}
                      label="Judul"
                      value={hl.title}
                      onChange={(title) => updateHighlight(hlIdx, { title })}
                    />
                    <FieldInput
                      id={`svc-hl-s-${cat}-${hlIdx}`}
                      label="Keterangan"
                      value={hl.subtitle}
                      onChange={(subtitle) => updateHighlight(hlIdx, { subtitle })}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Kartu Paket Layanan */}
          {activePlans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-ice/50 p-8 text-center">
              <p className="text-sm font-semibold text-navy">Belum ada paket di kategori ini.</p>
              <button type="button" onClick={addPlan} className={`${ADMIN_PILL_BTN_PRIMARY} mt-4`}>
                + Tambah Paket Pertama
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
              {activePlans.map((plan, pIdx) => (
                <div
                  key={getStableObjectKey(plan, `${cat}-plan`)}
                  className="space-y-3 rounded-2xl border border-line/60 bg-ice/60 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-3">
                    <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                      Paket 0{pIdx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => movePlan(pIdx, -1)}
                        disabled={pIdx === 0}
                        aria-label={`Pindahkan Paket ${pIdx + 1} ke atas`}
                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-line bg-white text-xs font-bold text-navy hover:border-navy disabled:opacity-35"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => movePlan(pIdx, 1)}
                        disabled={pIdx === activePlans.length - 1}
                        aria-label={`Pindahkan Paket ${pIdx + 1} ke bawah`}
                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-line bg-white text-xs font-bold text-navy hover:border-navy disabled:opacity-35"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removePlan(pIdx)}
                        className="inline-flex min-h-9 items-center rounded-lg border border-danger/35 bg-white px-2.5 text-[11px] font-semibold text-danger hover:border-danger"
                      >
                        Hapus Paket
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                    <input
                      type="checkbox"
                      checked={Boolean(plan.featured)}
                      onChange={(e) => updatePlan(pIdx, { featured: e.target.checked })}
                      className="h-4 w-4 accent-blue"
                    />
                    <span>Paket Unggulan (Kartu Biru)</span>
                  </label>

                  <FieldInput
                    id={`svc-plan-name-${cat}-${pIdx}`}
                    label="Nama Paket"
                    value={plan.name}
                    onChange={(name) => updatePlan(pIdx, { name })}
                  />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <FieldInput
                      id={`svc-plan-cad-${cat}-${pIdx}`}
                      label="Label Halaman / Tipe"
                      value={plan.cadence}
                      onChange={(cadence) => updatePlan(pIdx, { cadence })}
                    />
                    <FieldInput
                      id={`svc-plan-hi-${cat}-${pIdx}`}
                      label="Badge Unggulan (mis. PAKET 2)"
                      value={plan.highlightBadge ?? ''}
                      onChange={(highlightBadge) => updatePlan(pIdx, { highlightBadge })}
                    />
                  </div>

                  <div className="space-y-2 rounded-xl bg-white/80 p-3">
                    <FieldInput
                      id={`svc-plan-price-${cat}-${pIdx}`}
                      label="Harga Paket"
                      value={plan.price ?? ''}
                      onChange={(price) => updatePlan(pIdx, { price })}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                      <input
                        type="checkbox"
                        checked={plan.showPrice !== false}
                        onChange={(e) => updatePlan(pIdx, { showPrice: e.target.checked })}
                        className="h-4 w-4 accent-blue"
                      />
                      <span>Tampilkan Harga Kartu Ini</span>
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <FieldInput
                      id={`svc-plan-tech-${cat}-${pIdx}`}
                      label="Badge Teknologi (Opsional)"
                      value={plan.techBadge ?? ''}
                      onChange={(techBadge) => updatePlan(pIdx, { techBadge })}
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {['Koding Kustom', 'WordPress Based', 'Meta & Google Ads'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => updatePlan(pIdx, { techBadge: preset })}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate hover:text-blue"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <FieldInput
                    id={`svc-plan-sum-${cat}-${pIdx}`}
                    label="Ringkasan Paket"
                    value={plan.summary}
                    onChange={(summary) => updatePlan(pIdx, { summary })}
                    multiline
                  />
                  <FieldInput
                    id={`svc-plan-fh-${cat}-${pIdx}`}
                    label="Judul Daftar Fitur (Opsional)"
                    value={plan.featuresHeading ?? ''}
                    onChange={(featuresHeading) => updatePlan(pIdx, { featuresHeading })}
                  />
                  <LinesEditor
                    id={`svc-plan-feat-${cat}-${pIdx}`}
                    label="Daftar Fitur (1 baris = 1 poin)"
                    items={plan.features}
                    onChange={(features) => updatePlan(pIdx, { features })}
                  />
                  <FieldInput
                    id={`svc-plan-to-${cat}-${pIdx}`}
                    label="Tujuan Tombol CTA"
                    value={plan.to}
                    onChange={(to) => updatePlan(pIdx, { to })}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Catatan Kaki Opsional menyatu di bawah daftar kartu */}
          <div className="border-t border-line/70 pt-5">
            <FieldInput
              id={`svc-plan-disclaimer-${cat}`}
              label="Catatan Kaki Bawah Paket (Opsional)"
              value={activeDisclaimer}
              onChange={updateDisclaimer}
              multiline
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
            <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
              Batal
            </button>
            <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Paket Layanan'}</span>
              <ArrowIcon />
            </button>
          </div>
        </section>
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />
    </div>
  )
}
