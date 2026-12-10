import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getAdminOverviewStats } from '@/services/adminService'
import type { AdminOverviewStats, AdminPermission, AdminSession, LeadStatus } from '@/types'
import { hasAdminPermission } from '@/utils/adminPermissions'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_CARD_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  AdminIcon,
  type AdminIconName,
  AdminNotice,
  AdminStatusBadge,
} from '@/components/admin/AdminUi'

const PIPELINE_META: Array<{ status: LeadStatus; label: string; barClass: string; pillClass: string }> = [
  { status: 'new', label: 'Baru', barClass: 'bg-blue', pillClass: 'bg-soft text-blue' },
  { status: 'contacted', label: 'Dihubungi', barClass: 'bg-navy', pillClass: 'bg-ice text-navy' },
  { status: 'qualified', label: 'Potensial', barClass: 'bg-emerald-600', pillClass: 'bg-emerald-50 text-emerald-800' },
  { status: 'archived', label: 'Diarsipkan', barClass: 'bg-slate/45', pillClass: 'bg-ice text-slate' },
]

export default function AdminOverviewPage() {
  usePageMeta('Admin Overview | Dexs Digital', undefined, { noIndex: true })

  const session = useOutletContext<AdminSession | undefined>()
  const canLeads = hasAdminPermission(session, 'leads')
  const canProjects = hasAdminPermission(session, 'projects')
  const canInsights = hasAdminPermission(session, 'insights')

  const [stats, setStats] = useState<AdminOverviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getAdminOverviewStats({
      leads: canLeads,
      projects: canProjects,
      insights: canInsights,
    })
      .then((data) => {
        if (active) setStats(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [canLeads, canProjects, canInsights])

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Memuat ringkasan dashboard">
        <div className="h-28 rounded-2xl bg-soft/45" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-white" />
      </div>
    )
  }

  if (error || !stats) {
    return <AdminNotice type="error" message={error ?? 'Data ringkasan belum tersedia.'} onDismiss={() => setError(null)} />
  }

  const allStatCards: Array<{
    permission: AdminPermission
    label: string
    value: number
    sub: string
    to: string
    icon: AdminIconName
    badgeClass: string
  }> = [
    {
      permission: 'leads',
      label: 'Pesan Masuk Baru',
      value: stats.newLeads,
      sub: 'Menunggu tindak lanjut',
      to: '/admin/leads',
      icon: 'leads',
      badgeClass: 'bg-soft text-blue',
    },
    {
      permission: 'leads',
      label: 'Total Pesan Leads',
      value: stats.totalLeads,
      sub: 'Semua formulir tercatat',
      to: '/admin/leads',
      icon: 'overview',
      badgeClass: 'bg-emerald-50 text-emerald-800',
    },
    {
      permission: 'projects',
      label: 'Proyek Tayang',
      value: stats.publishedProjects,
      sub: `${stats.draftProjects} masih draf`,
      to: '/admin/projects',
      icon: 'projects',
      badgeClass: 'bg-soft text-blue',
    },
    {
      permission: 'insights',
      label: 'Artikel Tayang',
      value: stats.publishedInsights,
      sub: `${stats.draftInsights} masih draf`,
      to: '/admin/insights',
      icon: 'insights',
      badgeClass: 'bg-amber-50 text-amber-800',
    },
  ]

  const statCards = allStatCards.filter((card) => hasAdminPermission(session, card.permission))

  const allModules: Array<{
    num: string
    permission: AdminPermission
    title: string
    desc: string
    to: string
  }> = [
    { num: '01', permission: 'leads', title: 'Leads', desc: 'Pantau formulir klien & ekspor data.', to: '/admin/leads' },
    { num: '02', permission: 'projects', title: 'Portofolio (Projects)', desc: 'Studi kasus proyek & tahapan kerja.', to: '/admin/projects' },
    { num: '03', permission: 'insights', title: 'Artikel (Insights)', desc: 'Tulis artikel & atur optimasi SEO.', to: '/admin/insights' },
    { num: '04', permission: 'services', title: 'Paket Layanan', desc: 'Kartu paket & harga Web Dev / Iklan.', to: '/admin/services' },
    { num: '05', permission: 'pages', title: 'Konten Halaman', desc: 'Teks Home, Services, About & Contact.', to: '/admin/pages' },
    { num: '06', permission: 'media', title: 'Galeri Media', desc: 'Kelola gambar yang sudah diunggah.', to: '/admin/media' },
    { num: '07', permission: 'settings', title: 'Pengaturan Situs', desc: 'Email penerima leads, WA & Footer.', to: '/admin/settings' },
    { num: '08', permission: 'users', title: 'Pengguna & Akses', desc: 'Kelola akun karyawan & izin menu.', to: '/admin/users' },
  ]

  const modules = allModules.filter((m) => hasAdminPermission(session, m.permission))

  const visibleDraftItems = stats.draftItems.filter((item) =>
    item.type === 'project' ? canProjects : canInsights,
  )

  const totalPipeline = Math.max(
    1,
    PIPELINE_META.reduce((acc, item) => acc + (stats.leadPipeline[item.status] ?? 0), 0),
  )

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-soft/50 p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-blue">
            Workspace Admin
          </span>
          <h2 className="mt-3 font-display text-xl font-bold text-navy sm:text-2xl">
            Selamat datang, {session?.fullName || 'Tim Dexs Digital'}
          </h2>
          <p className="mt-1 text-sm text-slate">
            {canLeads
              ? stats.newLeads > 0
                ? `Ada ${stats.newLeads} pesan calon klien baru yang perlu ditinjau.`
                : 'Semua pesan masuk calon klien sudah tertangani.'
              : 'Pilih menu di samping untuk mulai mengelola konten website.'}
          </p>
        </div>

        {canLeads && (
          <Link to="/admin/leads" className={`${ADMIN_PILL_BTN_PRIMARY} shrink-0`}>
            <span>Buka Pesan Masuk</span>
            <ArrowIcon />
          </Link>
        )}
      </section>

      {statCards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <Link
              key={card.label}
              to={card.to}
              className={`${ADMIN_CARD_CLASS} p-6 transition hover:shadow-[0_10px_28px_rgba(36,91,219,0.08)]`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold text-slate">{card.label}</p>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${card.badgeClass}`}>
                  <AdminIcon name={card.icon} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-navy">{card.value}</p>
              <p className="mt-1.5 text-xs text-slate">{card.sub}</p>
            </Link>
          ))}
        </div>
      )}

      {(canLeads || canProjects || canInsights) && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_1fr]">
          {canLeads && (
            <section className={`${ADMIN_CARD_CLASS} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-navy">Status Pesan Masuk</h2>
                  <p className="text-xs text-slate">Progres tindak lanjut calon klien</p>
                </div>
                <Link to="/admin/leads" className="text-xs font-semibold text-blue hover:underline">
                  Lihat semua →
                </Link>
              </div>

              <div className="space-y-3.5">
                {PIPELINE_META.map((item) => {
                  const count = stats.leadPipeline[item.status] ?? 0
                  const pct = Math.round((count / totalPipeline) * 100)
                  return (
                    <div key={item.status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${item.pillClass}`}>
                          {item.label}
                        </span>
                        <span className="font-semibold text-navy">
                          {count} <span className="font-normal text-slate">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ice">
                        <div className={`h-full rounded-full ${item.barClass}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {(canProjects || canInsights) && (
            <section className={`${ADMIN_CARD_CLASS} p-6`}>
              <div className="flex items-center justify-between pb-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-navy">Antrean Draf</h2>
                  <p className="text-xs text-slate">Artikel &amp; proyek yang belum ditayangkan</p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  {visibleDraftItems.length} draf
                </span>
              </div>

              {visibleDraftItems.length === 0 ? (
                <div className="rounded-2xl bg-ice/60 p-6 text-center">
                  <p className="text-sm font-medium text-navy">Semua konten sudah diterbitkan</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleDraftItems.slice(0, 5).map((item) => (
                    <Link
                      key={`${item.type}-${item.id}`}
                      to={item.type === 'project' ? `/admin/projects?id=${item.id}` : `/admin/insights?id=${item.id}`}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-ice/55 px-4 py-3 transition hover:bg-soft/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-blue uppercase">
                            {item.type}
                          </span>
                          <span className="truncate text-sm font-semibold text-navy">{item.title}</span>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-blue">Buka →</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-6 ${canLeads ? 'xl:grid-cols-[1.45fr_1fr]' : ''}`}>
        {canLeads && (
          <section className={`${ADMIN_CARD_CLASS} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-navy">Pesan Masuk Terbaru</h2>
                <p className="text-xs text-slate">Formulir konsultasi terakhir yang masuk</p>
              </div>
              <Link
                to="/admin/leads"
                className="inline-flex min-h-11 items-center rounded-full bg-ice px-4 text-xs font-semibold text-navy transition hover:bg-soft hover:text-blue"
              >
                Lihat semua →
              </Link>
            </div>

            {stats.recentLeads.length === 0 ? (
              <p className="rounded-xl bg-ice/60 p-6 text-center text-sm text-slate">Belum ada pesan masuk.</p>
            ) : (
              <div className="space-y-2.5">
                {stats.recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between gap-3 rounded-xl bg-ice/55 p-4 transition hover:bg-soft/40 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-display text-sm font-bold text-blue shadow-xs"
                      >
                        {lead.company.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-semibold text-navy">{lead.company}</span>
                          <AdminStatusBadge status={lead.status} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate">
                          {lead.name} · {lead.service}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/admin/leads?id=${lead.id}`}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-line bg-white px-4 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                    >
                      Lihat
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className={`${ADMIN_CARD_CLASS} p-6`}>
          <div className="pb-5">
            <h2 className="font-display text-lg font-bold text-navy">Pintasan Menu</h2>
            <p className="text-xs text-slate">Menu yang tersedia untuk akun Anda</p>
          </div>

          <div className="space-y-2.5">
            {modules.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line/60 bg-white p-3.5 transition hover:border-blue/40 hover:bg-ice/50"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-soft font-display text-xs font-bold text-blue">
                    {item.num}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy">{item.title}</p>
                    <p className="text-xs text-slate">{item.desc}</p>
                  </div>
                </div>
                <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-semibold text-navy">Buka</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
