import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import dexsLogo from '@/assets/logo-dexs.png'
import { hasSupabase, supabase } from '@/lib/supabase'
import { signOutAdmin, updateOwnPassword } from '@/services/adminAuthService'
import { getAdminHeaderNotifications } from '@/services/adminService'
import type { AdminHeaderNotificationData, AdminPermission, AdminSession } from '@/types'
import {
  getDefaultAdminRoute,
  getRequiredPermissionForPath,
  getRoleDisplayLabel,
  hasAdminPermission,
} from '@/utils/adminPermissions'
import { ScrollToTopButton } from '@/components/ui/ScrollToTopButton'
import { AdminCommandPalette } from './AdminCommandPalette'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminIcon,
  type AdminIconName,
  AdminNotice,
  AdminStatusBadge,
} from './AdminUi'

interface NavGroup {
  heading: string
  items: Array<{
    to: string
    label: string
    icon: AdminIconName
    end: boolean
    permission: AdminPermission
  }>
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Utama',
    items: [
      { to: '/admin', label: 'Overview', icon: 'overview', end: true, permission: 'overview' },
      { to: '/admin/leads', label: 'Leads', icon: 'leads', end: false, permission: 'leads' },
    ],
  },
  {
    heading: 'Konten',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: 'projects', end: false, permission: 'projects' },
      { to: '/admin/insights', label: 'Insights', icon: 'insights', end: false, permission: 'insights' },
      { to: '/admin/services', label: 'Paket Layanan', icon: 'services', end: false, permission: 'services' },
      { to: '/admin/pages', label: 'Konten Halaman', icon: 'pages', end: false, permission: 'pages' },
      { to: '/admin/media', label: 'Galeri Media', icon: 'media', end: false, permission: 'media' },
    ],
  },
  {
    heading: 'Sistem',
    items: [
      { to: '/admin/settings', label: 'Pengaturan Situs', icon: 'settings', end: false, permission: 'settings' },
      { to: '/admin/users', label: 'Pengguna & Akses', icon: 'users', end: false, permission: 'users' },
    ],
  },
]

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/leads': 'Leads',
  '/admin/projects': 'Projects',
  '/admin/insights': 'Insights',
  '/admin/services': 'Paket Layanan',
  '/admin/pages': 'Konten Halaman',
  '/admin/media': 'Galeri Media',
  '/admin/settings': 'Pengaturan Situs',
  '/admin/users': 'Pengguna & Akses',
}

export function AdminLayout({ session }: { session: AdminSession }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [notifications, setNotifications] = useState<AdminHeaderNotificationData>({
    newCount: 0,
    recentLeads: [],
  })

  // Self password change modal
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [pwBusy, setPwBusy] = useState(false)
  const [pwNotice, setPwNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const toggleBtnRef = useRef<HTMLButtonElement>(null)
  const bellWrapRef = useRef<HTMLDivElement>(null)

  const canSeeLeads = hasAdminPermission(session, 'leads')
  const requiredPermission = getRequiredPermissionForPath(pathname)
  const hasRouteAccess = hasAdminPermission(session, requiredPermission)
  const fallbackRoute = getDefaultAdminRoute(session)
  const roleLabel = getRoleDisplayLabel(session.role, session.permissions)
  const displayName = session.fullName || session.email.split('@')[0] || 'Admin'
  const pageTitle = PAGE_TITLES[pathname] ?? 'Overview'
  const avatarLetter = displayName.trim().charAt(0).toUpperCase() || 'A'

  const visibleNavGroups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => hasAdminPermission(session, item.permission)),
      })).filter((group) => group.items.length > 0),
    [session],
  )

  const refreshNotifications = useCallback(async () => {
    if (!canSeeLeads) return
    try {
      const data = await getAdminHeaderNotifications()
      setNotifications(data)
    } catch {
      // Keep previous notification state on transient network failure
    }
  }, [canSeeLeads])

  useEffect(() => {
    setDrawerOpen(false)
    setBellOpen(false)
    void refreshNotifications()
  }, [pathname, refreshNotifications])

  useEffect(() => {
    if (!canSeeLeads) return
    const onFocus = () => void refreshNotifications()
    const onLeadsUpdated = () => void refreshNotifications()

    window.addEventListener('focus', onFocus)
    window.addEventListener('dexs-admin-leads-updated', onLeadsUpdated)

    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null
    if (hasSupabase() && supabase) {
      try {
        channel = supabase
          .channel('admin-leads-notifications')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
            void refreshNotifications()
          })
          .subscribe()
      } catch {
        channel = null
      }
    }

    return () => {
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dexs-admin-leads-updated', onLeadsUpdated)
      if (channel && supabase) {
        void supabase.removeChannel(channel)
      }
    }
  }, [canSeeLeads, refreshNotifications])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)')
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false)
    }
    mq.addEventListener('change', onResize)
    return () => mq.removeEventListener('change', onResize)
  }, [])

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])

  useEffect(() => {
    if (!bellOpen) return
    const onMouseDown = (event: MouseEvent) => {
      if (bellWrapRef.current && !bellWrapRef.current.contains(event.target as Node)) {
        setBellOpen(false)
      }
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    window.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('keydown', onEscape)
    }
  }, [bellOpen])

  useEffect(() => {
    document.body.classList.toggle('menu-open', drawerOpen)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false)
        toggleBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  async function handleSignOut() {
    setSigningOut(true)
    await signOutAdmin()
    navigate('/admin/login', { replace: true })
  }

  function openSelfPasswordModal() {
    setNewPassword('')
    setConfirmPassword('')
    setShowPw(false)
    setPwNotice(null)
    setPasswordModalOpen(true)
  }

  async function handleUpdateOwnPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPwNotice(null)
    if (newPassword.length < 8) {
      setPwNotice({ type: 'error', message: 'Kata sandi baru minimal 8 karakter.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPwNotice({ type: 'error', message: 'Konfirmasi kata sandi tidak cocok.' })
      return
    }
    setPwBusy(true)
    try {
      await updateOwnPassword(newPassword)
      setPwNotice({ type: 'success', message: 'Kata sandi akun Anda berhasil diperbarui.' })
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPwNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.',
      })
    } finally {
      setPwBusy(false)
    }
  }

  return (
    <div className="admin-shell min-h-screen bg-ice text-navy lg:flex">
      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        aria-label="Navigasi admin"
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-[260px] shrink-0 flex-col justify-between border-r border-line/60 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="flex items-center justify-between gap-2 px-2 pb-6">
            <Link
              to={fallbackRoute}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap"
              aria-label="Dexs Digital Admin Home"
            >
              <img src={dexsLogo} alt="DEXS DIGITAL" className="h-9 w-auto object-contain" />
              <span className="rounded-full bg-soft px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-blue">
                Admin
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false)
                toggleBtnRef.current?.focus()
              }}
              aria-label="Tutup menu navigasi"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate hover:bg-ice hover:text-navy lg:hidden"
            >
              ✕
            </button>
          </div>

          <nav className="space-y-6">
            {visibleNavGroups.map((group) => (
              <div key={group.heading}>
                <p className="px-3.5 pb-2 text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                  {group.heading}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm transition ${
                          isActive
                            ? 'bg-soft font-semibold text-blue'
                            : 'font-medium text-slate hover:bg-ice hover:text-navy'
                        }`
                      }
                    >
                      <AdminIcon name={item.icon} />
                      <span>{item.label}</span>
                      {item.to === '/admin/leads' && canSeeLeads && notifications.newCount > 0 && (
                        <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-blue px-2 py-0.5 text-[11px] font-bold text-white">
                          {notifications.newCount}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-line/60 p-4">
          <div className="rounded-2xl bg-ice p-3.5">
            <p className="truncate text-xs font-bold text-navy">{displayName}</p>
            {session.jobTitle && (
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate">{session.jobTitle}</p>
            )}
            <span className="mt-2 inline-flex rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-blue">
              {roleLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={openSelfPasswordModal}
            className="flex min-h-10 w-full items-center justify-start gap-3 rounded-xl px-3.5 text-xs font-semibold text-navy transition hover:bg-ice"
          >
            <AdminIcon name="key" />
            <span>Ubah Kata Sandi Saya</span>
          </button>

          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex min-h-10 w-full items-center justify-start gap-3 rounded-xl px-3.5 text-xs font-semibold text-slate transition hover:bg-danger/8 hover:text-danger disabled:opacity-50"
          >
            <AdminIcon name="logout" />
            <span>{signingOut ? 'Keluar...' : 'Keluar'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Scrim */}
      {drawerOpen && (
        <button
          type="button"
          aria-label="Tutup latar menu navigasi"
          onClick={() => {
            setDrawerOpen(false)
            toggleBtnRef.current?.focus()
          }}
          className="no-print fixed inset-0 z-40 bg-navy/25 lg:hidden"
        />
      )}

      {/* Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col" inert={drawerOpen}>
        <header className="no-print px-4 pt-6 pb-2 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={toggleBtnRef}
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-expanded={drawerOpen}
                aria-controls="admin-sidebar"
                aria-label="Buka menu navigasi"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-navy lg:hidden"
              >
                <AdminIcon name="menu" />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate">
                  <span className="font-semibold text-blue">Dashboard</span>
                  {pathname !== '/admin' && <span> / {pageTitle}</span>}
                </p>
                <h1 className="truncate font-display text-2xl font-bold tracking-[-0.03em] text-navy sm:text-3xl">
                  {hasRouteAccess ? pageTitle : 'Akses Dibatasi'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Pencarian cepat (Ctrl+K)"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-medium text-slate shadow-xs transition hover:border-blue hover:text-navy sm:px-4"
              >
                <AdminIcon name="search" className="h-4 w-4 text-navy" />
                <span className="hidden sm:inline">Cari cepat...</span>
                <kbd className="hidden rounded-md bg-ice px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate md:inline">
                  Ctrl K
                </kbd>
              </button>

              {canSeeLeads && (
                <div ref={bellWrapRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setBellOpen((prev) => !prev)}
                    aria-expanded={bellOpen}
                    aria-label={`Notifikasi (${notifications.newCount} pesan baru)`}
                    className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-xs transition hover:border-blue hover:text-blue"
                  >
                    <AdminIcon name="bell" />
                    {notifications.newCount > 0 && (
                      <span className="absolute -top-1 -right-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-blue px-1.5 text-[10px] font-bold text-white ring-2 ring-white">
                        {notifications.newCount > 9 ? '9+' : notifications.newCount}
                      </span>
                    )}
                  </button>

                  {bellOpen && (
                    <div
                      role="region"
                      aria-label="Pesan masuk terbaru"
                      className="absolute right-0 z-50 mt-2 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-line/70 bg-white p-4 shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-line/60 pb-3">
                        <div>
                          <p className="font-display text-sm font-bold text-navy">Pesan Masuk Terbaru</p>
                          <p className="text-[11px] text-slate">
                            {notifications.newCount > 0
                              ? `${notifications.newCount} pesan baru menunggu ditindaklanjuti`
                              : 'Belum ada pesan baru'}
                          </p>
                        </div>
                        <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-semibold text-blue">
                          Inbox
                        </span>
                      </div>

                      {notifications.recentLeads.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate">Belum ada pesan masuk.</p>
                      ) : (
                        <div className="my-2 space-y-1">
                          {[...notifications.recentLeads]
                            .sort((a, b) => (a.status === 'new' ? -1 : b.status === 'new' ? 1 : 0))
                            .map((lead) => (
                              <Link
                                key={lead.id}
                                to={`/admin/leads?id=${lead.id}`}
                                onClick={() => setBellOpen(false)}
                                className="flex min-h-11 flex-col gap-1 rounded-xl px-3 py-2.5 transition hover:bg-ice"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-xs font-semibold text-navy">{lead.company}</span>
                                  <AdminStatusBadge status={lead.status} />
                                </div>
                                <p className="truncate text-[11px] text-slate">
                                  {lead.name} · {lead.service}
                                </p>
                              </Link>
                            ))}
                        </div>
                      )}

                      <Link
                        to="/admin/leads"
                        onClick={() => setBellOpen(false)}
                        className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-ice text-xs font-semibold text-navy transition hover:bg-soft hover:text-blue"
                      >
                        Buka Leads →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold text-navy shadow-xs transition hover:border-navy sm:inline-flex"
              >
                <span>Lihat Website</span>
                <AdminIcon name="external" className="h-3.5 w-3.5" />
              </Link>

              <div className="hidden items-center gap-2.5 md:flex">
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft font-display text-sm font-bold text-blue"
                >
                  {avatarLetter}
                </div>
                <div className="text-left">
                  <p className="max-w-[180px] truncate text-xs font-semibold text-navy">{displayName}</p>
                  <p className="text-[11px] text-slate">{roleLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" key={pathname} className="page-enter mx-auto w-full max-w-[1400px] flex-1 px-4 pt-4 pb-10 sm:px-6 lg:px-8">
          {hasRouteAccess ? (
            <Outlet context={session} />
          ) : (
            <section className={`${ADMIN_CARD_CLASS} mx-auto mt-6 max-w-xl space-y-4 p-8 text-center`}>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <AdminIcon name="alert" className="h-6 w-6" />
              </span>
              <h2 className="font-display text-2xl font-bold text-navy">Akses Dibatasi</h2>
              <p className="text-sm leading-relaxed text-slate">
                Akun Anda belum memiliki izin untuk membuka menu ini. Hubungi Super Admin apabila Anda membutuhkan akses ke bagian ini.
              </p>
              <div className="pt-2">
                <Link to={fallbackRoute} className={ADMIN_PILL_BTN_PRIMARY}>
                  Kembali ke Menu Utama →
                </Link>
              </div>
            </section>
          )}
        </main>
      </div>

      <div className="no-print">
        <ScrollToTopButton hidden={drawerOpen} />
      </div>

      <AdminCommandPalette open={paletteOpen} session={session} onClose={() => setPaletteOpen(false)} />

      {/* Modal Ubah Kata Sandi Saya */}
      {passwordModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !pwBusy) setPasswordModalOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="self-pw-title"
            className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="self-pw-title" className="font-display text-lg font-bold text-navy">
                  Ubah Kata Sandi Saya
                </h2>
                <p className="mt-0.5 text-xs text-slate">{session.email}</p>
              </div>
              <button
                type="button"
                disabled={pwBusy}
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Tutup modal ubah kata sandi"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line text-slate hover:text-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>

            {pwNotice && <AdminNotice type={pwNotice.type} message={pwNotice.message} />}

            <form onSubmit={handleUpdateOwnPassword} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="self-new-pw" className="text-xs font-semibold text-navy">
                  Kata Sandi Baru (Min. 8 karakter)
                </label>
                <div className="relative">
                  <input
                    id="self-new-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan kata sandi baru..."
                    className={`${ADMIN_INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((prev) => !prev)}
                    aria-label={showPw ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:text-navy"
                  >
                    <AdminIcon name={showPw ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="self-confirm-pw" className="text-xs font-semibold text-navy">
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  id="self-confirm-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang kata sandi baru..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={pwBusy}
                  onClick={() => setPasswordModalOpen(false)}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  Tutup
                </button>
                <button type="submit" disabled={pwBusy} className={ADMIN_PILL_BTN_PRIMARY}>
                  <span>{pwBusy ? 'Menyimpan...' : 'Simpan Kata Sandi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
