// Supabase Edge Function: manage-admin-users
// Handles Super Admin user management actions (list, create, update_access, reset_password, delete)
// using SUPABASE_SERVICE_ROLE_KEY after verifying caller JWT & Super Admin status.

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const VALID_PERMISSIONS = [
  'overview',
  'leads',
  'projects',
  'services',
  'insights',
  'pages',
  'media',
  'settings',
  'users',
] as const

type AdminPermission = (typeof VALID_PERMISSIONS)[number]

const VALID_PERMISSION_SET = new Set<string>(VALID_PERMISSIONS)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const BIRTH_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/

function parseBirthDate(raw: unknown): { ok: true; iso: string; password: string } | { ok: false; error: string } {
  const value = typeof raw === 'string' ? raw.trim() : ''
  const match = BIRTH_DATE_REGEX.exec(value)
  if (!match) {
    return { ok: false, error: 'Format tanggal lahir tidak valid (gunakan YYYY-MM-DD).' }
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
    return { ok: false, error: 'Tanggal lahir tidak valid.' }
  }
  const now = new Date()
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  if (dt.getTime() > todayUtc || year < 1920) {
    return { ok: false, error: 'Tanggal lahir tidak boleh di masa depan.' }
  }
  const dd = match[3]
  const mm = match[2]
  const yyyy = match[1]
  return { ok: true, iso: value, password: `${dd}${mm}${yyyy}` }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  })
}

function sanitizePermissions(raw: unknown, role: string): AdminPermission[] {
  if (role === 'super_admin' || role === 'admin') {
    return [...VALID_PERMISSIONS]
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

function normalizeRoleInput(rawRole: unknown): string {
  const r = typeof rawRole === 'string' ? rawRole.trim() : ''
  if (!r) return 'custom'
  if (r === 'admin') return 'super_admin'
  return r
}

function isSuperAdminRole(role: string | undefined): boolean {
  return role === 'super_admin' || role === 'admin'
}

async function serviceFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? ''
  const headers = new Headers(init.headers)
  headers.set('apikey', serviceKey)
  headers.set('Authorization', `Bearer ${serviceKey}`)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers,
  })
}

interface AdminUserRow {
  user_id: string
  email: string
  full_name?: string | null
  job_title?: string | null
  birth_date?: string | null
  role: string
  is_active?: boolean
  permissions?: unknown
  created_at?: string
  updated_at?: string
}

interface AuthAdminUser {
  id: string
  email?: string
  last_sign_in_at?: string | null
  email_confirmed_at?: string | null
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode request tidak didukung.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim()
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim()
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse({ error: 'Konfigurasi server Supabase belum lengkap.' }, 500)
  }

  const authHeader = req.headers.get('authorization')?.trim() ?? ''
  const token = authHeader.replace(/^Bearer\s+/i, '').trim()
  if (!token) {
    return jsonResponse({ error: 'Sesi login tidak ditemukan. Silakan login ulang.' }, 401)
  }

  // 1. Verifikasi token JWT pemanggil ke Supabase Auth
  const callerRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${token}`,
    },
  })
  if (!callerRes.ok) {
    return jsonResponse({ error: 'Sesi login Anda sudah kedaluwarsa. Silakan login ulang.' }, 401)
  }
  const callerAuth = (await callerRes.json()) as { id?: string; email?: string }
  const callerId = callerAuth?.id
  if (!callerId) {
    return jsonResponse({ error: 'Pengguna tidak valid.' }, 401)
  }

  // 2. Pastikan pemanggil adalah Super Admin aktif di public.admin_users
  const callerRowRes = await serviceFetch(
    `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(callerId)}&select=user_id,email,role,is_active,permissions&limit=1`,
  )
  if (!callerRowRes.ok) {
    return jsonResponse({ error: 'Gagal memverifikasi hak akses pemanggil.' }, 500)
  }
  const callerRows = (await callerRowRes.json()) as AdminUserRow[]
  const callerRow = callerRows[0]
  if (!callerRow || callerRow.is_active === false || !isSuperAdminRole(callerRow.role)) {
    return jsonResponse({ error: 'Akses ditolak. Fitur ini hanya untuk Super Admin aktif.' }, 403)
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Format data permintaan tidak valid.' }, 400)
  }

  const action = typeof body.action === 'string' ? body.action.trim() : ''

  // ACTION: list
  if (action === 'list') {
    const [rowsRes, authListRes] = await Promise.all([
      serviceFetch(
        '/rest/v1/admin_users?select=user_id,email,full_name,job_title,birth_date,role,is_active,permissions,created_at,updated_at&order=created_at.asc',
      ),
      serviceFetch('/auth/v1/admin/users?page=1&per_page=200'),
    ])

    if (!rowsRes.ok) {
      const msg = await rowsRes.text()
      return jsonResponse({ error: `Gagal memuat daftar akun: ${msg}` }, 500)
    }

    const rows = (await rowsRes.json()) as AdminUserRow[]
    const authUsersMap = new Map<string, AuthAdminUser>()
    if (authListRes.ok) {
      const authPayload = (await authListRes.json()) as { users?: AuthAdminUser[] }
      for (const au of authPayload.users ?? []) {
        authUsersMap.set(au.id, au)
      }
    }

    const users = rows.map((row) => {
      const authMeta = authUsersMap.get(row.user_id)
      return {
        userId: row.user_id,
        email: row.email,
        fullName: row.full_name ?? '',
        jobTitle: row.job_title ?? '',
        birthDate: row.birth_date ?? null,
        role: row.role,
        isActive: row.is_active !== false,
        permissions: sanitizePermissions(row.permissions, row.role),
        lastSignInAt: authMeta?.last_sign_in_at ?? null,
        createdAt: row.created_at ?? null,
        updatedAt: row.updated_at ?? null,
      }
    })

    return jsonResponse({ users }, 200)
  }

  // ACTION: create
  if (action === 'create') {
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
    const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim() : ''
    const rawBirthDate = typeof body.birthDate === 'string' ? body.birthDate.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const manualPassword = typeof body.password === 'string' ? body.password : ''
    const role = normalizeRoleInput(body.role)
    const permissions = sanitizePermissions(body.permissions, role)

    if (!fullName) {
      return jsonResponse({ error: 'Nama lengkap wajib diisi.' }, 400)
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return jsonResponse({ error: 'Format alamat email tidak valid.' }, 400)
    }

    let birthDateIso: string | null = null
    let derivedPassword = ''
    if (rawBirthDate) {
      const parsedDate = parseBirthDate(rawBirthDate)
      if (!parsedDate.ok) {
        return jsonResponse({ error: parsedDate.error }, 400)
      }
      birthDateIso = parsedDate.iso
      derivedPassword = parsedDate.password
    } else if (!manualPassword) {
      return jsonResponse({ error: 'Tanggal lahir wajib diisi untuk membentuk kata sandi awal (DDMMYYYY).' }, 400)
    }

    const password = manualPassword.length > 0 ? manualPassword : derivedPassword
    if (password.length < 8) {
      return jsonResponse({ error: 'Kata sandi awal minimal 8 karakter.' }, 400)
    }
    if (!isSuperAdminRole(role) && permissions.length === 0) {
      return jsonResponse({ error: 'Pilih minimal 1 menu hak akses untuk akun baru.' }, 400)
    }

    const existingCheck = await serviceFetch(
      `/rest/v1/admin_users?email=eq.${encodeURIComponent(email)}&select=user_id&limit=1`,
    )
    if (existingCheck.ok) {
      const existingRows = (await existingCheck.json()) as AdminUserRow[]
      if (existingRows.length > 0) {
        return jsonResponse({ error: `Email ${email} sudah terdaftar di tim admin.` }, 409)
      }
    }

    const authCreateRes = await serviceFetch('/auth/v1/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, job_title: jobTitle },
      }),
    })

    if (!authCreateRes.ok) {
      const errBody = await authCreateRes.text()
      if (errBody.toLowerCase().includes('already')) {
        return jsonResponse({ error: `Email ${email} sudah terdaftar di sistem login.` }, 409)
      }
      return jsonResponse({ error: `Gagal membuat akun Auth: ${errBody}` }, 400)
    }

    const createdAuth = (await authCreateRes.json()) as AuthAdminUser
    if (!createdAuth?.id) {
      return jsonResponse({ error: 'Gagal mendapatkan ID pengguna baru dari Auth.' }, 500)
    }

    const dbInsertRes = await serviceFetch('/rest/v1/admin_users', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        user_id: createdAuth.id,
        email,
        full_name: fullName,
        job_title: jobTitle,
        birth_date: birthDateIso,
        role,
        is_active: true,
        permissions,
      }),
    })

    if (!dbInsertRes.ok) {
      const dbErr = await dbInsertRes.text()
      // Rollback auth user so no orphan remains
      await serviceFetch(`/auth/v1/admin/users/${encodeURIComponent(createdAuth.id)}`, {
        method: 'DELETE',
      }).catch(() => {})
      return jsonResponse({ error: `Gagal menyimpan hak akses akun: ${dbErr}` }, 500)
    }

    const inserted = (await dbInsertRes.json()) as AdminUserRow[]
    const row = inserted[0]
    return jsonResponse(
      {
        user: {
          userId: row?.user_id ?? createdAuth.id,
          email,
          fullName,
          jobTitle,
          birthDate: birthDateIso,
          role,
          isActive: true,
          permissions,
          lastSignInAt: null,
          createdAt: row?.created_at ?? null,
          updatedAt: row?.updated_at ?? null,
        },
      },
      201,
    )
  }

  // ACTION: update_access
  if (action === 'update_access') {
    const userId = typeof body.userId === 'string' ? body.userId.trim() : ''
    if (!userId) {
      return jsonResponse({ error: 'ID akun wajib disertakan.' }, 400)
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
    const hasJobTitle = typeof body.jobTitle === 'string'
    const jobTitle = hasJobTitle ? (body.jobTitle as string).trim() : undefined
    const hasBirthDate = 'birthDate' in body
    const rawBirthDate = typeof body.birthDate === 'string' ? body.birthDate.trim() : ''
    const role = normalizeRoleInput(body.role)
    const isActive = body.isActive !== false
    const permissions = sanitizePermissions(body.permissions, role)

    if (!isSuperAdminRole(role) && permissions.length === 0) {
      return jsonResponse({ error: 'Pilih minimal 1 menu hak akses untuk pengguna.' }, 400)
    }

    let birthDatePatch: string | null | undefined = undefined
    if (hasBirthDate) {
      if (rawBirthDate) {
        const parsedDate = parseBirthDate(rawBirthDate)
        if (!parsedDate.ok) {
          return jsonResponse({ error: parsedDate.error }, 400)
        }
        birthDatePatch = parsedDate.iso
      } else {
        birthDatePatch = null
      }
    }

    if (userId === callerId) {
      if (!isActive || !isSuperAdminRole(role) || !permissions.includes('users')) {
        return jsonResponse(
          {
            error:
              'Demi keamanan, Anda tidak dapat menonaktifkan akun sendiri atau mencabut izin Super Admin / Kelola Pengguna milik Anda sendiri.',
          },
          400,
        )
      }
    }

    const patchBody: Record<string, unknown> = {
      role,
      is_active: isActive,
      permissions,
    }
    if (fullName) {
      patchBody.full_name = fullName
    }
    if (jobTitle !== undefined) {
      patchBody.job_title = jobTitle
    }
    if (birthDatePatch !== undefined) {
      patchBody.birth_date = birthDatePatch
    }

    const updateRes = await serviceFetch(
      `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        headers: {
          Prefer: 'return=representation',
        },
        body: JSON.stringify(patchBody),
      },
    )

    if (!updateRes.ok) {
      const msg = await updateRes.text()
      return jsonResponse({ error: `Gagal memperbarui hak akses: ${msg}` }, 500)
    }

    const updatedRows = (await updateRes.json()) as AdminUserRow[]
    const row = updatedRows[0]
    if (!row) {
      return jsonResponse({ error: 'Akun tidak ditemukan.' }, 404)
    }

    return jsonResponse(
      {
        user: {
          userId: row.user_id,
          email: row.email,
          fullName: row.full_name ?? '',
          jobTitle: row.job_title ?? '',
          birthDate: row.birth_date ?? null,
          role: row.role,
          isActive: row.is_active !== false,
          permissions: sanitizePermissions(row.permissions, row.role),
          createdAt: row.created_at ?? null,
          updatedAt: row.updated_at ?? null,
        },
      },
      200,
    )
  }

  // ACTION: reset_password
  if (action === 'reset_password') {
    const userId = typeof body.userId === 'string' ? body.userId.trim() : ''
    const useBirthDate = body.useBirthDate === true
    let newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

    if (!userId) {
      return jsonResponse({ error: 'ID akun wajib disertakan.' }, 400)
    }

    const targetCheck = await serviceFetch(
      `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(userId)}&select=user_id,email,birth_date&limit=1`,
    )
    const targetRows = targetCheck.ok ? ((await targetCheck.json()) as AdminUserRow[]) : []
    if (targetRows.length === 0) {
      return jsonResponse({ error: 'Akun tidak terdaftar sebagai admin.' }, 404)
    }

    if (useBirthDate) {
      const parsed = parseBirthDate(targetRows[0].birth_date ?? '')
      if (!parsed.ok) {
        return jsonResponse({ error: 'Tanggal lahir belum tersimpan pada akun ini.' }, 400)
      }
      newPassword = parsed.password
    }

    if (newPassword.length < 8) {
      return jsonResponse({ error: 'Kata sandi baru minimal 8 karakter.' }, 400)
    }

    const pwRes = await serviceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify({ password: newPassword }),
    })

    if (!pwRes.ok) {
      const msg = await pwRes.text()
      return jsonResponse({ error: `Gagal mengatur ulang kata sandi: ${msg}` }, 500)
    }

    return jsonResponse(
      {
        ok: true,
        userId,
        email: targetRows[0].email,
      },
      200,
    )
  }

  // ACTION: delete
  if (action === 'delete') {
    const userId = typeof body.userId === 'string' ? body.userId.trim() : ''
    if (!userId) {
      return jsonResponse({ error: 'ID akun wajib disertakan.' }, 400)
    }
    if (userId === callerId) {
      return jsonResponse({ error: 'Anda tidak dapat menghapus akun yang sedang digunakan login.' }, 400)
    }

    const delAuthRes = await serviceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    })

    if (!delAuthRes.ok) {
      const msg = await delAuthRes.text()
      return jsonResponse({ error: `Gagal menghapus akun: ${msg}` }, 500)
    }

    // Ensure admin_users cleanup in case FK wasn't triggered
    await serviceFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }).catch(() => {})

    return jsonResponse({ ok: true, userId }, 200)
  }

  return jsonResponse({ error: `Aksi "${action}" tidak dikenal.` }, 400)
})
