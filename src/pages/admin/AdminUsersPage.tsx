import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  resetAdminUserPassword,
  updateAdminUserAccess,
} from '@/services/adminUsersService'
import type { AdminManagedUser, AdminPermission, AdminRolePreset, AdminSession } from '@/types'
import {
  ADMIN_ROLE_PRESETS,
  ALL_ADMIN_PERMISSIONS,
  JOB_TITLE_PRESETS,
  derivePasswordFromBirthDate,
  detectRolePreset,
  formatBirthDateDisplay,
  getRoleDisplayLabel,
  validateBirthDateInput,
} from '@/utils/adminPermissions'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminIcon,
  AdminNotice,
} from '@/components/admin/AdminUi'

function generateRandomPassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$'
  let out = ''
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(length)
    window.crypto.getRandomValues(arr)
    for (let i = 0; i < length; i += 1) {
      out += chars[arr[i] % chars.length]
    }
    return out
  }
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

function JobTitlePicker({
  inputId,
  value,
  onChange,
}: {
  inputId: string
  value: string
  onChange: (next: string) => void
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-xs font-semibold text-navy">
        Jabatan (Pilih cepat atau ketik custom)
      </label>
      <input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Contoh: Content Writer, Staff Gudang, atau ketik bebas..."
        className={ADMIN_INPUT_CLASS}
      />
      <div className="flex flex-wrap gap-1.5">
        {JOB_TITLE_PRESETS.map((preset) => {
          const active = value.trim().toLowerCase() === preset.toLowerCase()
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'border-blue bg-soft/60 text-blue'
                  : 'border-line/70 bg-ice/60 text-slate hover:border-blue/40 hover:text-navy'
              }`}
            >
              {preset}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function formatLastSignIn(iso: string | null): string {
  if (!iso) return 'Belum pernah login'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Belum pernah login'
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminUsersPage() {
  usePageMeta('Kelola Pengguna & Akses | Admin | Dexs Digital', undefined, { noIndex: true })

  const currentSession = useOutletContext<AdminSession | undefined>()
  const { copied, copy } = useCopyFeedback()

  const [users, setUsers] = useState<AdminManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [modalNotice, setModalNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Modal: Tambah Akun Baru
  const [createOpen, setCreateOpen] = useState(false)
  const [createName, setCreateName] = useState('')
  const [createJobTitle, setCreateJobTitle] = useState('')
  const [createBirthDate, setCreateBirthDate] = useState('')
  const [createEmail, setCreateEmail] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [manualCreatePw, setManualCreatePw] = useState(false)
  const [showCreatePw, setShowCreatePw] = useState(true)
  const [createPreset, setCreatePreset] = useState<AdminRolePreset>('writer_leads')
  const [createPerms, setCreatePerms] = useState<AdminPermission[]>(['insights', 'media', 'leads'])
  const [createdCredentials, setCreatedCredentials] = useState<{
    fullName: string
    jobTitle: string
    email: string
    password: string
    roleLabel: string
  } | null>(null)

  // Modal: Edit Hak Akses
  const [editTarget, setEditTarget] = useState<AdminManagedUser | null>(null)
  const [editName, setEditName] = useState('')
  const [editJobTitle, setEditJobTitle] = useState('')
  const [editBirthDate, setEditBirthDate] = useState('')
  const [editPreset, setEditPreset] = useState<AdminRolePreset>('writer_leads')
  const [editPerms, setEditPerms] = useState<AdminPermission[]>([])
  const [editActive, setEditActive] = useState(true)

  // Modal: Reset Kata Sandi
  const [resetTarget, setResetTarget] = useState<AdminManagedUser | null>(null)
  const [resetPassword, setResetPassword] = useState('')
  const [showResetPw, setShowResetPw] = useState(false)
  const [resetResult, setResetResult] = useState<{ email: string; password: string } | null>(null)

  // Modal: Hapus Akun (konfirmasi 2 langkah)
  const [deleteTarget, setDeleteTarget] = useState<AdminManagedUser | null>(null)
  const [deleteConfirmStep, setDeleteConfirmStep] = useState(1)

  const refreshUsers = useCallback(async () => {
    setLoading(true)
    try {
      const list = await listAdminUsers()
      setUsers(list)
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal memuat daftar pengguna.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshUsers()
  }, [refreshUsers])

  function applyPresetToCreate(presetId: AdminRolePreset) {
    setCreatePreset(presetId)
    const found = ADMIN_ROLE_PRESETS.find((p) => p.id === presetId)
    if (found) {
      setCreatePerms([...found.permissions])
    }
  }

  function applyPresetToEdit(presetId: AdminRolePreset) {
    setEditPreset(presetId)
    const found = ADMIN_ROLE_PRESETS.find((p) => p.id === presetId)
    if (found) {
      setEditPerms([...found.permissions])
    }
  }

  function togglePermission(
    list: AdminPermission[],
    perm: AdminPermission,
    setList: (next: AdminPermission[]) => void,
    setPreset: (next: AdminRolePreset) => void,
  ) {
    const exists = list.includes(perm)
    const next = exists ? list.filter((p) => p !== perm) : [...list, perm]
    setList(next)
    setPreset('custom')
  }

  function openCreateModal() {
    setCreateName('')
    setCreateJobTitle('')
    setCreateBirthDate('')
    setCreateEmail('')
    setCreatePassword('')
    setManualCreatePw(false)
    setShowCreatePw(true)
    applyPresetToCreate('writer_leads')
    setCreatedCredentials(null)
    setCreateOpen(true)
    setModalNotice(null)
    setNotice(null)
  }

  function handleBirthDateChange(nextDate: string) {
    setCreateBirthDate(nextDate)
    if (!manualCreatePw) {
      setCreatePassword(derivePasswordFromBirthDate(nextDate))
    }
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setModalNotice(null)
    setNotice(null)
    if (!createName.trim() || !createEmail.trim()) {
      setModalNotice({ type: 'error', message: 'Nama lengkap dan email wajib diisi.' })
      return
    }
    const birthCheck = createBirthDate.trim() ? validateBirthDateInput(createBirthDate) : null
    if (birthCheck && !birthCheck.valid) {
      setModalNotice({ type: 'error', message: birthCheck.reason })
      return
    }
    const effectivePassword = manualCreatePw
      ? createPassword
      : birthCheck && birthCheck.valid
        ? birthCheck.password
        : createPassword

    if (!manualCreatePw && !createBirthDate.trim()) {
      setModalNotice({ type: 'error', message: 'Isi tanggal lahir karyawan untuk membuat kata sandi awal (DDMMYYYY).' })
      return
    }
    if (effectivePassword.length < 8) {
      setModalNotice({ type: 'error', message: 'Kata sandi awal minimal 8 karakter.' })
      return
    }
    if (createPreset !== 'super_admin' && createPerms.length === 0) {
      setModalNotice({ type: 'error', message: 'Pilih minimal 1 menu yang bisa diakses.' })
      return
    }

    setBusy(true)
    try {
      const roleValue = createPreset === 'super_admin' ? 'super_admin' : createPreset
      const created = await createAdminUser({
        fullName: createName.trim(),
        jobTitle: createJobTitle.trim(),
        birthDate: createBirthDate.trim(),
        email: createEmail.trim(),
        password: manualCreatePw ? createPassword : '',
        role: roleValue,
        permissions: createPerms,
      })
      setCreatedCredentials({
        fullName: created.fullName,
        jobTitle: created.jobTitle,
        email: created.email,
        password: effectivePassword,
        roleLabel: getRoleDisplayLabel(created.role, created.permissions),
      })
      await refreshUsers()
      setNotice({ type: 'success', message: `Akun "${created.fullName}" berhasil dibuat.` })
    } catch (err) {
      setModalNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal membuat akun baru.',
      })
    } finally {
      setBusy(false)
    }
  }

  function openEditModal(user: AdminManagedUser) {
    const preset = detectRolePreset(user.role, user.permissions)
    setEditTarget(user)
    setEditName(user.fullName)
    setEditJobTitle(user.jobTitle)
    setEditBirthDate(user.birthDate ?? '')
    setEditPreset(preset)
    setEditPerms([...user.permissions])
    setEditActive(user.isActive)
    setModalNotice(null)
    setNotice(null)
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editTarget) return
    setModalNotice(null)
    setNotice(null)
    if (editBirthDate.trim()) {
      const birthCheck = validateBirthDateInput(editBirthDate)
      if (!birthCheck.valid) {
        setModalNotice({ type: 'error', message: birthCheck.reason })
        return
      }
    }
    if (editPreset !== 'super_admin' && editPerms.length === 0) {
      setModalNotice({ type: 'error', message: 'Pilih minimal 1 menu hak akses.' })
      return
    }

    setBusy(true)
    try {
      const updated = await updateAdminUserAccess({
        userId: editTarget.userId,
        fullName: editName.trim() || editTarget.fullName,
        jobTitle: editJobTitle.trim(),
        birthDate: editBirthDate.trim() || null,
        role: editPreset === 'super_admin' ? 'super_admin' : editPreset,
        isActive: editActive,
        permissions: editPerms,
      })
      setUsers((prev) => prev.map((u) => (u.userId === updated.userId ? { ...u, lastSignInAt: u.lastSignInAt } : u)))
      setEditTarget(null)
      setModalNotice(null)
      await refreshUsers()
      setNotice({ type: 'success', message: `Profil & hak akses "${updated.fullName}" berhasil diperbarui.` })
    } catch (err) {
      setModalNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal memperbarui hak akses.',
      })
    } finally {
      setBusy(false)
    }
  }

  function openResetModal(user: AdminManagedUser) {
    setResetTarget(user)
    const dobPassword = user.birthDate ? derivePasswordFromBirthDate(user.birthDate) : ''
    setResetPassword(dobPassword || generateRandomPassword(10))
    setShowResetPw(true)
    setResetResult(null)
    setModalNotice(null)
    setNotice(null)
  }

  async function handleResetPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resetTarget) return
    setModalNotice(null)
    setNotice(null)
    if (resetPassword.length < 8) {
      setModalNotice({ type: 'error', message: 'Kata sandi baru minimal 8 karakter.' })
      return
    }
    setBusy(true)
    try {
      const res = await resetAdminUserPassword({
        userId: resetTarget.userId,
        newPassword: resetPassword,
      })
      setResetResult({ email: res.email, password: resetPassword })
      setNotice({ type: 'success', message: `Kata sandi untuk ${res.email} berhasil diubah.` })
    } catch (err) {
      setModalNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.',
      })
    } finally {
      setBusy(false)
    }
  }

  function openDeleteModal(user: AdminManagedUser) {
    setDeleteTarget(user)
    setDeleteConfirmStep(1)
    setModalNotice(null)
    setNotice(null)
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setBusy(true)
    setModalNotice(null)
    setNotice(null)
    try {
      await deleteAdminUser(deleteTarget.userId)
      const deletedEmail = deleteTarget.email
      setDeleteTarget(null)
      setModalNotice(null)
      await refreshUsers()
      setNotice({ type: 'success', message: `Akun "${deletedEmail}" berhasil dihapus.` })
    } catch (err) {
      setModalNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal menghapus akun.',
      })
    } finally {
      setBusy(false)
    }
  }

  const activeCount = users.filter((u) => u.isActive).length

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7`}>
        <div>
          <h2 className="font-display text-xl font-bold text-navy">Daftar Pengguna &amp; Hak Akses</h2>
          <p className="mt-0.5 text-xs text-slate">
            {users.length} akun terdaftar · {activeCount} aktif
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className={ADMIN_PILL_BTN_PRIMARY}>
          + Tambah Akun Baru
        </button>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-slate`}>
          Belum ada data pengguna.
        </div>
      ) : (
        <div className="space-y-4">
          {users.map((user) => {
            const isSelf = currentSession?.userId === user.userId
            const roleLabel = getRoleDisplayLabel(user.role, user.permissions)
            const isSuper = user.role === 'super_admin' || user.role === 'admin'

            return (
              <article
                key={user.userId}
                className={`${ADMIN_CARD_CLASS} flex flex-col justify-between gap-5 p-5 sm:p-6 lg:flex-row lg:items-center`}
              >
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-lg font-bold text-navy">
                      {user.fullName || user.email.split('@')[0]}
                    </h3>
                    {user.jobTitle && (
                      <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                        {user.jobTitle}
                      </span>
                    )}
                    {isSelf && (
                      <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-bold text-blue">
                        Akun Anda
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isSuper ? 'bg-navy text-white' : 'bg-ice text-navy'
                      }`}
                    >
                      {roleLabel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        user.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {user.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate">
                    <span className="font-medium text-navy">{user.email}</span>
                    {user.birthDate && (
                      <>
                        <span>·</span>
                        <span>Lahir: {formatBirthDateDisplay(user.birthDate)}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>Login terakhir: {formatLastSignIn(user.lastSignInAt)}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {isSuper ? (
                      <span className="rounded-full border border-blue/25 bg-soft/45 px-3 py-1 text-[11px] font-semibold text-blue">
                        Akses Penuh (Semua 9 Menu)
                      </span>
                    ) : user.permissions.length === 0 ? (
                      <span className="rounded-full bg-ice px-3 py-1 text-[11px] text-slate">
                        Belum ada izin menu
                      </span>
                    ) : (
                      user.permissions.map((perm) => {
                        const meta = ALL_ADMIN_PERMISSIONS.find((m) => m.key === perm)
                        return (
                          <span
                            key={perm}
                            className="rounded-full border border-line/70 bg-ice px-3 py-1 text-[11px] font-semibold text-navy"
                          >
                            {meta?.label ?? perm}
                          </span>
                        )
                      })
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(user)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    <AdminIcon name="edit" />
                    <span>Edit &amp; Hak Akses</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openResetModal(user)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    <AdminIcon name="key" />
                    <span>Reset Sandi</span>
                  </button>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => openDeleteModal(user)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5"
                    >
                      <AdminIcon name="trash" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* MODAL: TAMBAH AKUN BARU */}
      {createOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setCreateOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-user-title"
            className={`${ADMIN_CARD_CLASS} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl sm:p-8`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-line/70 pb-4">
              <div>
                <h2 id="create-user-title" className="font-display text-xl font-bold text-navy">
                  Tambah Akun Tim Baru
                </h2>
                <p className="mt-0.5 text-xs text-slate">Buat akun login karyawan dan tentukan menu yang boleh diakses.</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setCreateOpen(false)}
                aria-label="Tutup modal tambah akun"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line text-slate hover:text-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>

            {createdCredentials ? (
              <div className="mt-6 space-y-5">
                <AdminNotice
                  type="success"
                  message={`Akun untuk ${createdCredentials.fullName} berhasil dibuat dan langsung aktif.`}
                />
                <div className="space-y-2.5 rounded-2xl border border-blue/25 bg-soft/35 p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-blue">Info Login Karyawan</p>
                  <p className="text-sm text-navy">
                    <strong>Nama:</strong> {createdCredentials.fullName}
                    {createdCredentials.jobTitle ? ` · ${createdCredentials.jobTitle}` : ''} ({createdCredentials.roleLabel})
                  </p>
                  <p className="text-sm text-navy">
                    <strong>Email:</strong> {createdCredentials.email}
                  </p>
                  <p className="text-sm text-navy">
                    <strong>Kata Sandi Awal:</strong>{' '}
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-navy">
                      {createdCredentials.password}
                    </code>
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void copy(
                        `Login Admin Dexs Digital\nEmail: ${createdCredentials.email}\nKata Sandi: ${createdCredentials.password}`,
                      )
                    }
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    <AdminIcon name="copy" />
                    <span>{copied ? 'Tersalin!' : 'Salin Info Login'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className={ADMIN_PILL_BTN_PRIMARY}
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateSubmit} className="mt-6 space-y-5">
                {modalNotice && (
                  <AdminNotice type={modalNotice.type} message={modalNotice.message} onDismiss={() => setModalNotice(null)} />
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="new-user-name" className="text-xs font-semibold text-navy">
                      Nama Lengkap *
                    </label>
                    <input
                      id="new-user-name"
                      required
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      placeholder="Contoh: Rina Kartika"
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="new-user-email" className="text-xs font-semibold text-navy">
                      Email Login *
                    </label>
                    <input
                      id="new-user-email"
                      type="email"
                      required
                      value={createEmail}
                      onChange={(e) => setCreateEmail(e.target.value)}
                      placeholder="rina@dexsdigital.com"
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>

                <JobTitlePicker
                  inputId="new-user-job"
                  value={createJobTitle}
                  onChange={setCreateJobTitle}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="new-user-dob" className="text-xs font-semibold text-navy">
                      Tanggal Lahir Karyawan *
                    </label>
                    <input
                      id="new-user-dob"
                      type="date"
                      required={!manualCreatePw}
                      max={new Date().toISOString().split('T')[0]}
                      value={createBirthDate}
                      onChange={(e) => handleBirthDateChange(e.target.value)}
                      className={ADMIN_INPUT_CLASS}
                    />
                    <p className="text-[11px] leading-snug text-slate">
                      Kata sandi awal otomatis dibuat dari tanggal lahir format DDMMYYYY (8 digit).
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="new-user-pw" className="text-xs font-semibold text-navy">
                        Kata Sandi Awal *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setManualCreatePw((prev) => {
                            const next = !prev
                            if (!next) {
                              setCreatePassword(derivePasswordFromBirthDate(createBirthDate))
                            }
                            return next
                          })
                        }}
                        className="text-[11px] font-semibold text-blue hover:underline"
                      >
                        {manualCreatePw ? 'Pakai DDMMYYYY otomatis' : 'Ubah sandi manual'}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="new-user-pw"
                        type={showCreatePw ? 'text' : 'password'}
                        required
                        minLength={8}
                        readOnly={!manualCreatePw}
                        value={createPassword}
                        onChange={(e) => {
                          setManualCreatePw(true)
                          setCreatePassword(e.target.value)
                        }}
                        placeholder={manualCreatePw ? 'Minimal 8 karakter' : 'Otomatis DDMMYYYY'}
                        className={`${ADMIN_INPUT_CLASS} pr-11 font-mono ${!manualCreatePw ? 'bg-ice/70' : ''}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCreatePw((prev) => !prev)}
                        aria-label={showCreatePw ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:text-navy"
                      >
                        <AdminIcon name={showCreatePw ? 'eyeOff' : 'eye'} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-navy">Pilih Peran Cepat (Template)</p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {ADMIN_ROLE_PRESETS.map((preset) => {
                      const active = createPreset === preset.id
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => applyPresetToCreate(preset.id)}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-blue bg-soft/45 ring-2 ring-blue/15'
                              : 'border-line/70 bg-ice/40 hover:border-blue/40'
                          }`}
                        >
                          <p className="text-xs font-bold text-navy">{preset.label}</p>
                          <p className="mt-1 text-[11px] leading-snug text-slate">{preset.description}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-line/70 pt-4">
                  <p className="text-xs font-semibold text-navy">Menu yang Bisa Diakses</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ALL_ADMIN_PERMISSIONS.map((perm) => {
                      const checked = createPreset === 'super_admin' || createPerms.includes(perm.key)
                      return (
                        <label
                          key={perm.key}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                            checked ? 'border-blue/40 bg-soft/25' : 'border-line/60 bg-white'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={createPreset === 'super_admin'}
                            checked={checked}
                            onChange={() =>
                              togglePermission(createPerms, perm.key, setCreatePerms, setCreatePreset)
                            }
                            className="mt-0.5 h-4 w-4 accent-blue"
                          />
                          <div>
                            <p className="text-xs font-bold text-navy">{perm.label}</p>
                            <p className="text-[11px] text-slate">{perm.description}</p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line/70 pt-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setCreateOpen(false)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={busy} className={ADMIN_PILL_BTN_PRIMARY}>
                    <span>{busy ? 'Membuat Akun...' : 'Buat Akun Sekarang'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ATUR HAK AKSES */}
      {editTarget && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setEditTarget(null)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-access-title"
            className={`${ADMIN_CARD_CLASS} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl sm:p-8`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-line/70 pb-4">
              <div>
                <h2 id="edit-access-title" className="font-display text-xl font-bold text-navy">
                  Atur Hak Akses Pengguna
                </h2>
                <p className="mt-0.5 text-xs text-slate">{editTarget.email}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditTarget(null)}
                aria-label="Tutup modal edit hak akses"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line text-slate hover:text-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-6 space-y-5">
              {modalNotice && (
                <AdminNotice type={modalNotice.type} message={modalNotice.message} onDismiss={() => setModalNotice(null)} />
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="edit-user-name" className="text-xs font-semibold text-navy">
                    Nama Lengkap
                  </label>
                  <input
                    id="edit-user-name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="edit-user-dob" className="text-xs font-semibold text-navy">
                    Tanggal Lahir
                  </label>
                  <input
                    id="edit-user-dob"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={editBirthDate}
                    onChange={(e) => setEditBirthDate(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <JobTitlePicker
                inputId="edit-user-job"
                value={editJobTitle}
                onChange={setEditJobTitle}
              />

              <div>
                <label
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-2 text-xs font-semibold ${
                    editActive ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  <span>Status Akun: {editActive ? 'Aktif (Bisa Login)' : 'Nonaktif (Terkunci)'}</span>
                  <input
                    type="checkbox"
                    disabled={currentSession?.userId === editTarget.userId}
                    checked={editActive}
                    onChange={(e) => setEditActive(e.target.checked)}
                    className="h-4 w-4 accent-blue"
                  />
                </label>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-navy">Template Peran</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ADMIN_ROLE_PRESETS.map((preset) => {
                    const active = editPreset === preset.id
                    const isSelf = currentSession?.userId === editTarget.userId
                    const disabledSelfPreset = isSelf && preset.id !== 'super_admin'
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={disabledSelfPreset}
                        aria-pressed={active}
                        onClick={() => applyPresetToEdit(preset.id)}
                        className={`rounded-2xl border p-3.5 text-left transition disabled:opacity-45 ${
                          active
                            ? 'border-blue bg-soft/45 ring-2 ring-blue/15'
                            : 'border-line/70 bg-ice/40 hover:border-blue/40'
                        }`}
                      >
                        <p className="text-xs font-bold text-navy">{preset.label}</p>
                        <p className="mt-1 text-[11px] leading-snug text-slate">{preset.description}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-line/70 pt-4">
                <p className="text-xs font-semibold text-navy">Izin Modul</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ALL_ADMIN_PERMISSIONS.map((perm) => {
                    const isSelf = currentSession?.userId === editTarget.userId
                    const checked = editPreset === 'super_admin' || editPerms.includes(perm.key)
                    return (
                      <label
                        key={perm.key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                          checked ? 'border-blue/40 bg-soft/25' : 'border-line/60 bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={editPreset === 'super_admin' || (isSelf && perm.key === 'users')}
                          checked={checked}
                          onChange={() =>
                            togglePermission(editPerms, perm.key, setEditPerms, setEditPreset)
                          }
                          className="mt-0.5 h-4 w-4 accent-blue"
                        />
                        <div>
                          <p className="text-xs font-bold text-navy">{perm.label}</p>
                          <p className="text-[11px] text-slate">{perm.description}</p>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line/70 pt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditTarget(null)}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  Batal
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PILL_BTN_PRIMARY}>
                  <span>{busy ? 'Menyimpan...' : 'Simpan Hak Akses'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET KATA SANDI */}
      {resetTarget && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setResetTarget(null)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-pw-title"
            className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-line/70 pb-4">
              <div>
                <h2 id="reset-pw-title" className="font-display text-lg font-bold text-navy">
                  Reset Kata Sandi Karyawan
                </h2>
                <p className="mt-0.5 text-xs text-slate">{resetTarget.fullName} ({resetTarget.email})</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setResetTarget(null)}
                aria-label="Tutup modal reset sandi"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line text-slate hover:text-navy"
              >
                <AdminIcon name="close" />
              </button>
            </div>

            {resetResult ? (
              <div className="space-y-4">
                <AdminNotice type="success" message={`Kata sandi ${resetResult.email} sudah diperbarui.`} />
                <div className="space-y-2 rounded-2xl border border-blue/25 bg-soft/35 p-4 text-sm text-navy">
                  <p>
                    <strong>Email:</strong> {resetResult.email}
                  </p>
                  <p>
                    <strong>Sandi Baru:</strong>{' '}
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold">
                      {resetResult.password}
                    </code>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void copy(
                        `Reset Sandi Admin Dexs Digital\nEmail: ${resetResult.email}\nSandi Baru: ${resetResult.password}`,
                      )
                    }
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    <AdminIcon name="copy" />
                    <span>{copied ? 'Tersalin!' : 'Salin Sandi Baru'}</span>
                  </button>
                  <button type="button" onClick={() => setResetTarget(null)} className={ADMIN_PILL_BTN_PRIMARY}>
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                {modalNotice && (
                  <AdminNotice type={modalNotice.type} message={modalNotice.message} onDismiss={() => setModalNotice(null)} />
                )}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="reset-new-pw" className="text-xs font-semibold text-navy">
                      Kata Sandi Baru (Min. 8 karakter)
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {resetTarget.birthDate && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetPassword(derivePasswordFromBirthDate(resetTarget.birthDate ?? ''))
                            setShowResetPw(true)
                          }}
                          className="text-xs font-semibold text-blue hover:underline"
                        >
                          Pakai Tanggal Lahir ({derivePasswordFromBirthDate(resetTarget.birthDate)})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setResetPassword(generateRandomPassword(10))
                          setShowResetPw(true)
                        }}
                        className="text-xs font-semibold text-slate hover:text-navy hover:underline"
                      >
                        Buat Sandi Acak
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      id="reset-new-pw"
                      type={showResetPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      className={`${ADMIN_INPUT_CLASS} pr-11 font-mono`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPw((prev) => !prev)}
                      aria-label={showResetPw ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:text-navy"
                    >
                      <AdminIcon name={showResetPw ? 'eyeOff' : 'eye'} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setResetTarget(null)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={busy} className={ADMIN_PILL_BTN_PRIMARY}>
                    <span>{busy ? 'Memproses...' : 'Simpan Sandi Baru'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: HAPUS AKUN (KONFIRMASI 2 LANGKAH) */}
      {deleteTarget && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setDeleteTarget(null)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-user-title"
            className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
          >
            <div>
              <h2 id="del-user-title" className="font-display text-lg font-bold text-navy">
                {deleteConfirmStep === 1 ? 'Hapus Akun Pengguna?' : 'Konfirmasi Terakhir Hapus Akun'}
              </h2>
              <p className="mt-2 text-sm text-slate">
                {deleteConfirmStep === 1 ? (
                  <>
                    Akun <strong>{deleteTarget.fullName}</strong> ({deleteTarget.email}) akan dihapus permanen dan tidak bisa login lagi.
                  </>
                ) : (
                  <>
                    Yakin ingin menghapus permanen <strong>{deleteTarget.email}</strong>? Tindakan ini tidak bisa dibatalkan.
                  </>
                )}
              </p>
            </div>

            {modalNotice && (
              <AdminNotice type={modalNotice.type} message={modalNotice.message} onDismiss={() => setModalNotice(null)} />
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleteTarget(null)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                Batal
              </button>
              {deleteConfirmStep === 1 ? (
                <button
                  type="button"
                  onClick={() => setDeleteConfirmStep(2)}
                  className="inline-flex min-h-11 items-center rounded-full bg-danger px-5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Lanjut Hapus
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDeleteConfirm()}
                  className="inline-flex min-h-11 items-center rounded-full bg-danger px-5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {busy ? 'Menghapus...' : 'Ya, Hapus Permanen'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
