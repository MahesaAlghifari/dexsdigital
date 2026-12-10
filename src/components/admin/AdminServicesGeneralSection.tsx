import { useState } from 'react'
import { Link } from 'react-router'
import {
  SERVICES_CONNECTED_GROWTH_DEFAULT,
  SERVICES_OVERVIEW,
  SERVICES_PORTFOLIO_PROOF_DEFAULT,
  SERVICES_PROCESS_DEFAULT,
} from '@/data/services'
import type { ServicesOverviewData } from '@/types'
import { normalizeServicesData } from '@/utils/contentNormalization'
import {
  DetailBadgeList,
  DetailField,
  DetailSectionCard,
  FieldInput,
  LinesEditor,
  StandardHeroCard,
} from './AdminPageFieldUi'
import { ADMIN_CARD_CLASS } from './AdminUi'

type ServiceCategory = 'web' | 'marketing'

function getOfferingIndexForCategory(offerings: ServicesOverviewData['offerings'], cat: ServiceCategory): number {
  const idx = offerings.findIndex((item) => {
    const lower = item.eyebrow.toLowerCase()
    const isMkt = lower.includes('marketing') || lower.includes('iklan')
    return cat === 'marketing' ? isMkt : !isMkt
  })
  return idx >= 0 ? idx : cat === 'marketing' ? Math.min(1, offerings.length - 1) : 0
}

function ServicesPackageRedirectBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue/25 bg-soft/45 px-5 py-4">
      <div className="space-y-0.5">
        <p className="text-xs font-bold text-navy">Kartu Paket &amp; Harga Layanan Dikelola Terpisah</p>
        <p className="text-xs text-slate">
          Ingin mengubah daftar Kartu Paket &amp; Harga Layanan (STELLAR, PLUS, BISNIS, Starter, Growth, Scale)?
        </p>
      </div>
      <Link
        to="/admin/services"
        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-blue px-4 text-xs font-semibold text-white transition hover:bg-navy"
      >
        <span>Buka Menu Paket Layanan</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function CategorySelector({
  value,
  onChange,
}: {
  value: ServiceCategory
  onChange: (next: ServiceCategory) => void
}) {
  return (
    <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
      <div>
        <p className="text-xs font-bold text-navy">Kategori Konten Umum</p>
        <p className="text-[11px] text-slate">Pilih layanan untuk melihat atau mengubah Offerings, Alur &amp; Proses Kerja.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange('web')}
          className={`inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition ${
            value === 'web' ? 'bg-navy text-white' : 'bg-ice text-slate hover:bg-soft hover:text-navy'
          }`}
        >
          01 · Pembuatan Website
        </button>
        <button
          type="button"
          onClick={() => onChange('marketing')}
          className={`inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition ${
            value === 'marketing' ? 'bg-navy text-white' : 'bg-ice text-slate hover:bg-soft hover:text-navy'
          }`}
        >
          02 · Iklan Berbayar
        </button>
      </div>
    </div>
  )
}

export function ReadOnlyServicesGeneralDetail({ data: rawData }: { data: ServicesOverviewData }) {
  const data = normalizeServicesData(rawData, SERVICES_OVERVIEW)
  const [cat, setCat] = useState<ServiceCategory>('web')
  const offIdx = getOfferingIndexForCategory(data.offerings, cat)
  const offering = data.offerings[offIdx] ?? data.offerings[0]
  const connected = data.connectedGrowthByCategory?.[cat] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[cat]
  const rawSteps = data.processByCategory?.[cat]
  const steps = Array.isArray(rawSteps) ? rawSteps : SERVICES_PROCESS_DEFAULT[cat]
  const proof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT

  return (
    <div className="space-y-6">
      <ServicesPackageRedirectBanner />

      <DetailSectionCard badge="01 · Hero" title={data.hero.title}>
        <DetailField label="Badge Atas (Eyebrow)" value={data.hero.eyebrow} />
        <DetailField label="Paragraf Pembuka" value={data.hero.text} />
      </DetailSectionCard>

      <CategorySelector value={cat} onChange={setCat} />

      {offering && (
        <DetailSectionCard
          badge={`02 · Penawaran (${cat === 'web' ? 'Pembuatan Website' : 'Iklan Berbayar'})`}
          title={offering.title}
        >
          <DetailField label="Deskripsi" value={offering.description} />
          <DetailBadgeList label="Poin Keunggulan Utama" items={offering.features} />
        </DetailSectionCard>
      )}

      <DetailSectionCard badge="03 · Alur Layanan Terpadu" title={connected.title}>
        <DetailField label="Eyebrow" value={connected.eyebrow} />
        <DetailField label="Penjelasan" value={connected.text} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {connected.nodes.map((node, idx) => (
            <div key={`${node.title}-${idx}`} className="rounded-xl bg-ice/70 p-4">
              <p className="font-display text-sm font-bold text-navy">{node.title}</p>
              <p className="mt-1 text-xs text-slate">{node.subtitle}</p>
            </div>
          ))}
        </div>
      </DetailSectionCard>

      <DetailSectionCard badge="04 · Proses Kerja (How We Deliver)" title="Langkah Pengerjaan">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {steps.map((step) => (
            <div key={step.number} className="space-y-2 rounded-xl bg-ice/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  Tahap {step.number}
                </span>
                <span className="text-[11px] font-medium text-slate">{step.tags.slice(0, 2).join(' · ')}</span>
              </div>
              <h3 className="font-display text-sm font-bold text-navy">{step.title}</h3>
              <p className="text-xs text-slate">{step.description}</p>
            </div>
          ))}
        </div>
      </DetailSectionCard>

      <DetailSectionCard badge="05 · Bukti Portofolio &amp; CTA Bawah" title={proof.title}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Eyebrow Portofolio" value={proof.eyebrow} />
          <DetailField label="Teks Tombol Portofolio" value={proof.ctaLabel} />
        </div>
        <DetailField label="Judul Ajakan Bawah (CTA)" value={data.ctaTitle} />
      </DetailSectionCard>
    </div>
  )
}

export function ServicesGeneralEditorSection({
  data: rawData,
  onChange,
}: {
  data: ServicesOverviewData
  onChange: (next: ServicesOverviewData) => void
}) {
  const data = normalizeServicesData(rawData, SERVICES_OVERVIEW)
  const [cat, setCat] = useState<ServiceCategory>('web')
  const offIdx = getOfferingIndexForCategory(data.offerings, cat)
  const offering = data.offerings[offIdx] ?? data.offerings[0]

  const connectedByCat = data.connectedGrowthByCategory ?? SERVICES_CONNECTED_GROWTH_DEFAULT
  const activeConnected = connectedByCat[cat] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[cat]

  const processByCat = data.processByCategory ?? SERVICES_PROCESS_DEFAULT
  const activeSteps = Array.isArray(processByCat[cat]) ? processByCat[cat] : SERVICES_PROCESS_DEFAULT[cat]

  const proof = data.portfolioProof ?? SERVICES_PORTFOLIO_PROOF_DEFAULT

  function emitChange(next: ServicesOverviewData) {
    onChange({ ...next, contentManaged: true })
  }

  function updateConnected(patch: Partial<typeof activeConnected>) {
    emitChange({
      ...data,
      connectedGrowthByCategory: {
        ...connectedByCat,
        [cat]: { ...activeConnected, ...patch },
      },
    })
  }

  function updateStep(stepIdx: number, patch: Partial<(typeof activeSteps)[number]>) {
    const nextSteps = activeSteps.map((s, idx) => (idx === stepIdx ? { ...s, ...patch } : s))
    emitChange({
      ...data,
      processByCategory: {
        ...processByCat,
        [cat]: nextSteps,
      },
    })
  }

  return (
    <div className="space-y-6">
      <ServicesPackageRedirectBanner />

      <StandardHeroCard prefix="svc" hero={data.hero} onChange={(hero) => emitChange({ ...data, hero })} />

      <CategorySelector value={cat} onChange={setCat} />

      {offering && (
        <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              02 · Penawaran ({cat === 'web' ? 'Pembuatan Website' : 'Iklan Berbayar'})
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-navy">Judul &amp; Penjelasan Layanan</h2>
          </div>
          <FieldInput
            id={`svc-off-t-${cat}`}
            label="Judul Utama"
            value={offering.title}
            onChange={(title) =>
              emitChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, title } : o)),
              })
            }
          />
          <FieldInput
            id={`svc-off-d-${cat}`}
            label="Deskripsi Singkat"
            value={offering.description}
            onChange={(description) =>
              emitChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, description } : o)),
              })
            }
            multiline
          />
          <LinesEditor
            id={`svc-off-f-${cat}`}
            label="Daftar Keunggulan (Yang Anda Dapatkan)"
            items={offering.features}
            onChange={(features) =>
              emitChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, features } : o)),
              })
            }
          />
        </section>
      )}

      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            03 · Connected Growth ({cat === 'web' ? 'Sistem Website' : 'Sistem Iklan'})
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">Alur Layanan Terpadu</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            id={`svc-cg-eye-${cat}`}
            label="Eyebrow"
            value={activeConnected.eyebrow}
            onChange={(eyebrow) => updateConnected({ eyebrow })}
          />
          <FieldInput
            id={`svc-cg-title-${cat}`}
            label="Judul"
            value={activeConnected.title}
            onChange={(title) => updateConnected({ title })}
          />
        </div>
        <FieldInput
          id={`svc-cg-text-${cat}`}
          label="Penjelasan"
          value={activeConnected.text}
          onChange={(text) => updateConnected({ text })}
          multiline
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {activeConnected.nodes.map((node, nIdx) => (
            <div key={`${cat}-node-${nIdx}`} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                Pilar 0{nIdx + 1}
              </span>
              <FieldInput
                id={`svc-cg-nt-${cat}-${nIdx}`}
                label="Judul Pilar"
                value={node.title}
                onChange={(title) =>
                  updateConnected({
                    nodes: activeConnected.nodes.map((it, i) => (i === nIdx ? { ...it, title } : it)),
                  })
                }
              />
              <FieldInput
                id={`svc-cg-ns-${cat}-${nIdx}`}
                label="Keterangan Singkat"
                value={node.subtitle}
                onChange={(subtitle) =>
                  updateConnected({
                    nodes: activeConnected.nodes.map((it, i) => (i === nIdx ? { ...it, subtitle } : it)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            04 · Proses Kerja (How We Deliver · {cat === 'web' ? 'Website' : 'Iklan Berbayar'})
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">Langkah Pengerjaan</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeSteps.map((step, sIdx) => (
            <div
              key={`${cat}-step-${step.number}-${sIdx}`}
              className="space-y-4 rounded-2xl border border-line/50 bg-ice/60 p-5"
            >
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                Tahap {step.number}
              </span>
              <FieldInput
                id={`svc-step-t-${cat}-${sIdx}`}
                label="Judul Tahap"
                value={step.title}
                onChange={(title) => updateStep(sIdx, { title })}
              />
              <FieldInput
                id={`svc-step-d-${cat}-${sIdx}`}
                label="Penjelasan Tahap"
                value={step.description}
                onChange={(description) => updateStep(sIdx, { description })}
                multiline
              />
              <LinesEditor
                id={`svc-step-tags-${cat}-${sIdx}`}
                label="Label Singkat (Pill Tags)"
                items={step.tags}
                onChange={(tags) => updateStep(sIdx, { tags })}
              />
            </div>
          ))}
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
          05 · Bukti Portofolio &amp; Ajakan Bawah (CTA)
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            id="svc-proof-eye"
            label="Eyebrow Portofolio"
            value={proof.eyebrow}
            onChange={(eyebrow) => emitChange({ ...data, portfolioProof: { ...proof, eyebrow } })}
          />
          <FieldInput
            id="svc-proof-cta"
            label="Teks Tombol Portofolio"
            value={proof.ctaLabel}
            onChange={(ctaLabel) => emitChange({ ...data, portfolioProof: { ...proof, ctaLabel } })}
          />
        </div>
        <FieldInput
          id="svc-proof-title"
          label="Judul Bukti Portofolio"
          value={proof.title}
          onChange={(title) => emitChange({ ...data, portfolioProof: { ...proof, title } })}
        />
        <FieldInput
          id="svc-cta"
          label="Judul Ajakan Bawah (CTA)"
          value={data.ctaTitle}
          onChange={(ctaTitle) => emitChange({ ...data, ctaTitle })}
        />
      </section>
    </div>
  )
}
