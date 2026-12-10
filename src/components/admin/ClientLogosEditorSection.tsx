import { useMemo, useState } from 'react'
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS, ADMIN_PILL_BTN_SECONDARY, AdminImageField } from '@/components/admin/AdminUi'
import type { ClientLogoItem } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

type LogoFilter = 'all' | 'active' | 'hidden'

function slugifyLogoId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'klien'}-${Date.now().toString(36)}`
}

export function ClientLogosEditorSection({
  logos,
  onChange,
}: {
  logos: ClientLogoItem[]
  onChange: (next: ClientLogoItem[]) => void
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<LogoFilter>('all')
  const [editingImageId, setEditingImageId] = useState<string | null>(null)
  const [addingNew, setAddingNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newLogoUrl, setNewLogoUrl] = useState<string | null>(null)
  const [newActive, setNewActive] = useState(true)
  const [addError, setAddError] = useState<string | null>(null)

  const priorityCount = useMemo(() => logos.filter((item) => item.active).length, [logos])
  const regularCount = logos.length - priorityCount

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return logos
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        if (filter === 'active' && !item.active) return false
        if (filter === 'hidden' && item.active) return false
        if (q && !item.name.toLowerCase().includes(q)) return false
        return true
      })
  }, [logos, filter, search])

  function toggleLogoActive(index: number) {
    onChange(logos.map((item, i) => (i === index ? { ...item, active: !item.active } : item)))
  }

  function updateLogoName(index: number, name: string) {
    onChange(logos.map((item, i) => (i === index ? { ...item, name } : item)))
  }

  function updateLogoUrl(index: number, nextUrl: string | null) {
    if (!nextUrl) return
    onChange(logos.map((item, i) => (i === index ? { ...item, logoUrl: nextUrl } : item)))
  }

  function moveLogo(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= logos.length) return
    const next = [...logos]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange(next)
  }

  function removeLogo(index: number) {
    const removed = logos[index]
    if (removed && editingImageId === removed.id) {
      setEditingImageId(null)
    }
    onChange(logos.filter((_, i) => i !== index))
  }

  function setAllVisibility(active: boolean) {
    onChange(logos.map((item) => ({ ...item, active })))
  }

  function handleConfirmAdd() {
    const cleanName = newName.trim()
    const cleanUrl = (newLogoUrl ?? '').trim()
    if (!cleanName) {
      setAddError('Masukkan nama perusahaan atau klien terlebih dahulu.')
      return
    }
    if (!cleanUrl) {
      setAddError('Unggah atau pilih gambar logo terlebih dahulu.')
      return
    }

    const nextItem: ClientLogoItem = {
      id: slugifyLogoId(cleanName),
      name: cleanName,
      logoUrl: cleanUrl,
      active: newActive,
    }

    onChange([nextItem, ...logos])
    setNewName('')
    setNewLogoUrl(null)
    setNewActive(true)
    setAddError(null)
    setAddingNew(false)
    setFilter('all')
    setSearch('')
  }

  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            06 · Logo Klien
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">Logo Klien (Tampil di Beranda)</h2>
          <p className="mt-1 text-xs text-slate">
            Semua logo tampil di Beranda; logo yang ditandai Prioritas Atas otomatis muncul di baris teratas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-ice px-3.5 py-1.5 text-xs font-semibold text-navy">
            <strong className="text-emerald-700">{priorityCount} Prioritas Atas</strong>
            <span className="mx-1.5 text-slate">·</span>
            <span className="text-slate">{regularCount} Urutan Reguler</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setAddError(null)
              setAddingNew((prev) => !prev)
            }}
            className="inline-flex min-h-10 items-center rounded-full bg-blue px-4 text-xs font-semibold text-white transition hover:bg-blue-hover"
          >
            {addingNew ? 'Tutup Form Tambah' : '+ Tambah Logo Baru'}
          </button>
        </div>
      </div>

      {addingNew && (
        <div className="space-y-4 rounded-2xl border-2 border-blue/30 bg-ice/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-navy">Tambah Logo Klien Baru</h3>
            <span className="text-[11px] text-slate">Disimpan saat Anda klik "Simpan Perubahan" di bawah</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="new-client-logo-name" className="text-xs font-semibold text-navy">
                Nama Perusahaan / Klien *
              </label>
              <input
                id="new-client-logo-name"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value)
                  if (addError) setAddError(null)
                }}
                placeholder="Contoh: PT Maju Bersama"
                className={ADMIN_INPUT_CLASS}
              />

              <label className="mt-2 inline-flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={newActive}
                  onChange={(e) => setNewActive(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                Tampilkan di Baris Teratas (Prioritas Atas)
              </label>
            </div>

            <div>
              <AdminImageField
                id="new-client-logo-upload"
                label="Gambar Logo Klien *"
                value={newLogoUrl}
                folder="pages"
                defaultAspect="free"
                defaultMockupStyle="none"
                showUrlInput
                onChange={(nextUrl) => {
                  setNewLogoUrl(nextUrl)
                  if (addError) setAddError(null)
                }}
              />
            </div>
          </div>

          {addError && (
            <p role="alert" className="rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-danger">
              {addError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleConfirmAdd}
              className="inline-flex min-h-10 items-center rounded-full bg-navy px-5 text-xs font-semibold text-white transition hover:bg-blue"
            >
              Tambahkan ke Daftar
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingNew(false)
                setAddError(null)
              }}
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-line/60 bg-ice/50 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Saring status logo klien">
          {[
            { key: 'all' as const, label: `Semua (${logos.length})` },
            { key: 'active' as const, label: `Prioritas Atas (${priorityCount})` },
            { key: 'hidden' as const, label: `Urutan Reguler (${regularCount})` },
          ].map((tab) => {
            const selected = filter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(tab.key)}
                className={`inline-flex min-h-9 items-center rounded-full px-3.5 text-xs font-semibold transition ${
                  selected ? 'bg-navy text-white' : 'bg-white text-slate hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama klien..."
            aria-label="Cari nama klien"
            className="min-h-9 w-full rounded-full border border-line bg-white px-4 text-xs text-navy placeholder:text-slate focus:border-blue focus:outline-none sm:w-52"
          />
          <button
            type="button"
            onClick={() => setAllVisibility(true)}
            className="inline-flex min-h-9 items-center rounded-full bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            Prioritas Semua
          </button>
          <button
            type="button"
            onClick={() => setAllVisibility(false)}
            className="inline-flex min-h-9 items-center rounded-full bg-white px-3.5 text-xs font-semibold text-slate transition hover:text-navy"
          >
            Reguler Semua
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-ice/40 p-8 text-center">
          <p className="text-sm font-semibold text-navy">Tidak ada logo klien yang cocok.</p>
          <p className="mt-1 text-xs text-slate">Coba ubah kata pencarian atau pilih tab "Semua".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map(({ item, index }) => {
            const isEditingImage = editingImageId === item.id
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition ${
                  item.active
                    ? 'border-emerald-200 bg-white shadow-xs'
                    : 'border-line/70 bg-ice/45'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate">#{index + 1}</span>
                    <button
                      type="button"
                      aria-pressed={item.active}
                      onClick={() => toggleLogoActive(index)}
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition ${
                        item.active
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate/15 text-slate hover:bg-slate/25 hover:text-navy'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${item.active ? 'bg-white' : 'bg-slate'}`}
                      />
                      {item.active ? 'Prioritas Atas · Baris Teratas' : 'Urutan Reguler · Tampil di Bawah'}
                    </button>
                  </div>

                  <div className="flex h-20 items-center justify-center rounded-xl border border-line/60 bg-white p-3">
                    <img
                      src={resolveMediaUrl(item.logoUrl)}
                      alt={item.name}
                      className="max-h-14 w-auto max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <label htmlFor={`client-logo-name-${item.id}`} className="sr-only">
                      Nama Klien
                    </label>
                    <input
                      id={`client-logo-name-${item.id}`}
                      value={item.name}
                      onChange={(e) => updateLogoName(index, e.target.value)}
                      placeholder="Nama klien"
                      className="w-full rounded-xl border border-line/80 bg-white px-3 py-2 text-xs font-semibold text-navy focus:border-blue focus:outline-none"
                    />
                  </div>

                  {isEditingImage && (
                    <div className="rounded-xl border border-line/70 bg-ice/60 p-3">
                      <AdminImageField
                        id={`client-logo-edit-${item.id}`}
                        label="Ganti Gambar Logo"
                        value={item.logoUrl}
                        folder="pages"
                        defaultAspect="free"
                        defaultMockupStyle="none"
                        showUrlInput
                        onChange={(nextUrl) => updateLogoUrl(index, nextUrl)}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveLogo(index, -1)}
                      disabled={index === 0}
                      title="Geser ke atas"
                      aria-label={`Geser ${item.name} ke atas`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-ice text-xs font-bold text-navy hover:bg-soft disabled:opacity-35"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLogo(index, 1)}
                      disabled={index === logos.length - 1}
                      title="Geser ke bawah"
                      aria-label={`Geser ${item.name} ke bawah`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-ice text-xs font-bold text-navy hover:bg-soft disabled:opacity-35"
                    >
                      ↓
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingImageId(isEditingImage ? null : item.id)}
                      className="text-xs font-semibold text-blue hover:underline"
                    >
                      {isEditingImage ? 'Tutup' : 'Ganti Gambar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLogo(index)}
                      className="text-xs font-semibold text-danger hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
