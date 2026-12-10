import type { AdminPermission, AdminRolePreset, AdminSession } from '@/types'

export interface AdminPermissionMeta {
  key: AdminPermission
  label: string
  description: string
  path: string
}

export const ALL_ADMIN_PERMISSIONS: AdminPermissionMeta[] = [
  {
    key: 'overview',
    label: 'Ringkasan Dashboard',
    description: 'Melihat statistik total pesan masuk, proyek & artikel.',
    path: '/admin',
  },
  {
    key: 'leads',
    label: 'Leads',
    description: 'Melihat, menindaklanjuti & ekspor data kontak calon klien.',
    path: '/admin/leads',
  },
  {
    key: 'insights',
    label: 'Artikel (Insights)',
    description: 'Membuat, mengedit, menerbitkan & mengatur SEO artikel.',
    path: '/admin/insights',
  },
  {
    key: 'media',
    label: 'Galeri Media',
    description: 'Mengunggah & mengelola gambar aset untuk artikel atau halaman.',
    path: '/admin/media',
  },
  {
    key: 'projects',
    label: 'Portofolio (Projects)',
    description: 'Mengelola studi kasus proyek website & iklan.',
    path: '/admin/projects',
  },
  {
    key: 'services',
    label: 'Paket Layanan',
    description: 'Mengedit kartu paket harga Web Development & Iklan Berbayar.',
    path: '/admin/services',
  },
  {
    key: 'pages',
    label: 'Konten Halaman',
    description: 'Mengedit teks halaman Home, About, Contact & layanan umum.',
    path: '/admin/pages',
  },
  {
    key: 'settings',
    label: 'Pengaturan Situs',
    description: 'Mengatur email penerima leads, WhatsApp, alamat & media sosial.',
    path: '/admin/settings',
  },
  {
    key: 'users',
    label: 'Kelola Pengguna & Akses',
    description: 'Menambah akun tim, mengatur hak akses & reset kata sandi.',
    path: '/admin/users',
  },
]

export const ALL_PERMISSION_KEYS: AdminPermission[] = ALL_ADMIN_PERMISSIONS.map((item) => item.key)

const VALID_PERMISSION_SET = new Set<string>(ALL_PERMISSION_KEYS)

export const ADMIN_ROLE_PRESETS: Array<{
  id: AdminRolePreset
  label: string
  roleValue: string
  description: string
  permissions: AdminPermission[]
}> = [
  {
    id: 'writer_leads',
    label: 'Penulis & Pengelola Leads',
    roleValue: 'writer_leads',
    description: 'Cocok untuk tim konten & CS: akses Artikel (Insights), Galeri Media, dan Leads.',
    permissions: ['insights', 'media', 'leads'],
  },
  {
    id: 'leads_only',
    label: 'Pengelola Leads Saja',
    roleValue: 'leads_only',
    description: 'Khusus admin/sales yang hanya memantau & merespon formulir kontak calon klien.',
    permissions: ['leads'],
  },
  {
    id: 'super_admin',
    label: 'Super Admin (Akses Penuh)',
    roleValue: 'super_admin',
    description: 'Pemilik / penanggung jawab utama dengan akses seluruh menu termasuk Kelola Pengguna.',
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    id: 'custom',
    label: 'Custom (Pilih Manual)',
    roleValue: 'custom',
    description: 'Bebas memilih sendiri modul mana saja yang boleh dibuka oleh karyawan.',
    permissions: ['insights', 'media'],
  },
]

export function sanitizeAdminPermissions(raw: unknown, role: string): AdminPermission[] {
  if (role === 'super_admin' || role === 'admin') {
    return [...ALL_PERMISSION_KEYS]
  }
  if (!Array.isArray(raw)) return []
  const seen = new Set<AdminPermission>()
  for (const item of raw) {
    if (typeof item === 'string' && VALID_PERMISSION_SET.has(item)) {
      seen.add(item as AdminPermission)
    }
  }
  return Array.from(seen)
}

export function isSuperAdminSession(session: Pick<AdminSession, 'role' | 'isActive'> | null | undefined): boolean {
  if (!session || !session.isActive) return false
  return session.role === 'super_admin' || session.role === 'admin'
}

export function hasAdminPermission(
  session: Pick<AdminSession, 'role' | 'isActive' | 'permissions'> | null | undefined,
  permission: AdminPermission,
): boolean {
  if (!session || !session.isActive) return false
  if (isSuperAdminSession(session)) return true
  return session.permissions.includes(permission)
}

export function getRequiredPermissionForPath(pathname: string): AdminPermission {
  const clean = pathname.replace(/\/+$/, '') || '/admin'
  if (clean === '/admin') return 'overview'
  if (clean.startsWith('/admin/leads')) return 'leads'
  if (clean.startsWith('/admin/projects')) return 'projects'
  if (clean.startsWith('/admin/insights')) return 'insights'
  if (clean.startsWith('/admin/services')) return 'services'
  if (clean.startsWith('/admin/pages')) return 'pages'
  if (clean.startsWith('/admin/media')) return 'media'
  if (clean.startsWith('/admin/settings')) return 'settings'
  if (clean.startsWith('/admin/users')) return 'users'
  return 'overview'
}

export function getDefaultAdminRoute(session: AdminSession | null | undefined): string {
  if (!session || !session.isActive) return '/admin/login'
  if (hasAdminPermission(session, 'overview')) return '/admin'
  const priorityOrder: AdminPermission[] = [
    'insights',
    'leads',
    'projects',
    'services',
    'pages',
    'media',
    'settings',
    'users',
  ]
  for (const perm of priorityOrder) {
    if (hasAdminPermission(session, perm)) {
      const match = ALL_ADMIN_PERMISSIONS.find((item) => item.key === perm)
      if (match) return match.path
    }
  }
  return '/admin'
}

export function detectRolePreset(role: string, permissions: AdminPermission[]): AdminRolePreset {
  if (role === 'super_admin' || role === 'admin') return 'super_admin'
  const sorted = [...permissions].sort().join(',')
  if (sorted === ['insights', 'leads', 'media'].sort().join(',')) return 'writer_leads'
  if (sorted === 'leads') return 'leads_only'
  return 'custom'
}

export function getRoleDisplayLabel(role: string, permissions: AdminPermission[]): string {
  const preset = detectRolePreset(role, permissions)
  if (preset === 'super_admin') return 'Super Admin'
  if (preset === 'writer_leads') return 'Penulis & Leads'
  if (preset === 'leads_only') return 'Pengelola Leads'
  return 'Akses Khusus'
}

export const JOB_TITLE_PRESETS: string[] = [
  'Content Writer',
  'Pengelola Leads / CS',
  'Digital Marketing Strategist',
  'Web Developer & Designer',
  'Finance',
  'Admin Operasional',
  'Owner / Super Admin',
]

const BIRTH_DATE_ISO_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/

export function validateBirthDateInput(raw: string): { valid: true; iso: string; password: string } | { valid: false; reason: string } {
  const value = raw.trim()
  const match = BIRTH_DATE_ISO_REGEX.exec(value)
  if (!match) {
    return { valid: false, reason: 'Pilih tanggal lahir yang valid.' }
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const dt = new Date(Date.UTC(year, month - 1, day))
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return { valid: false, reason: 'Tanggal lahir tidak valid.' }
  }
  const today = new Date()
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  if (dt.getTime() > todayUtc || year < 1920) {
    return { valid: false, reason: 'Tanggal lahir tidak boleh di masa depan.' }
  }
  const dd = match[3]
  const mm = match[2]
  const yyyy = match[1]
  return { valid: true, iso: value, password: `${dd}${mm}${yyyy}` }
}

export function derivePasswordFromBirthDate(birthDate: string): string {
  const res = validateBirthDateInput(birthDate)
  return res.valid ? res.password : ''
}

export function formatBirthDateDisplay(iso: string | null | undefined): string {
  if (!iso) return ''
  const match = BIRTH_DATE_ISO_REGEX.exec(iso.trim())
  if (!match) return ''
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  if (Number.isNaN(dt.getTime())) return ''
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function translateSupabaseAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase()
  if (msg.includes('invalid login credentials') || msg.includes('invalid email or password')) {
    return 'Email atau kata sandi salah. Silakan periksa kembali.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Hubungi Super Admin untuk mengaktifkan akun.'
  }
  if (msg.includes('too many requests') || msg.includes('rate limit')) {
    return 'Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.'
  }
  if (msg.includes('same password') || msg.includes('different from the old password')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.'
  }
  if (msg.includes('password should be at least') || msg.includes('weak password')) {
    return 'Kata sandi minimal 8 karakter dan gunakan kombinasi huruf serta angka.'
  }
  if (msg.includes('dinonaktifkan') || msg.includes('terdaftar sebagai tim admin')) {
    return rawMessage
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.'
  }
  return rawMessage || 'Terjadi kendala saat masuk. Silakan coba beberapa saat lagi.'
}
