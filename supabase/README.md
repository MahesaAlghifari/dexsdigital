# Supabase Backend Setup — Dexs Digital

Panduan singkat untuk menghubungkan website Dexs Digital ke Supabase PostgreSQL, Storage, Auth Admin, dan Edge Function notifikasi lead.

> Selama `.env.local` belum diisi (`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`), frontend otomatis berjalan dalam mode fallback lokal memakai `src/data/*.ts`.

---

## 1. Buat Project Supabase
1. Login ke [Supabase Dashboard](https://supabase.com/dashboard) lalu klik **New project**.
2. Catat **Project URL** dan **anon public key** di **Project Settings → API**.

---

## 2. Jalankan Skema, RLS, Storage & Seed
Buka **SQL Editor** di Supabase Dashboard, lalu jalankan berturut-turut:
1. Isi file `supabase/migrations/001_initial_schema.sql` (membuat `admin_users`, `is_admin()`, `site_settings`, `page_contents`, `projects`, `case_study_sections`, `insights`, `leads`, mengaktifkan RLS pada semua tabel, dan membuat bucket publik `media`).
2. Isi file `supabase/seed.sql` (mengisi data awal seluruh halaman, 4 proyek + 24 case study sections, dan 5 insights secara idempoten).

---

## 3. Buat Akun Admin Pertama (Persiapan Phase 3B)
1. Buka **Authentication → Users → Add user** di Supabase Dashboard dan buat user admin dengan email & password.
2. Salin `User UID` dan jalankan SQL berikut di **SQL Editor** (ganti placeholder dengan UID dan email admin):

```sql
INSERT INTO public.admin_users (user_id, email, role)
VALUES ('<USER_UUID_DARI_AUTH_USERS>', 'admin@dexsdigital.com', 'admin')
ON CONFLICT (user_id) DO NOTHING;
```

---

## 4. Isi `.env.local` di Project Root
Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

Restart `pnpm dev`. Saat form `/contact` disubmit, lead baru akan tersimpan ke tabel `public.leads` dengan pesan konfirmasi mode Supabase.

---

## 5. (Opsional) Deploy Notifikasi Email Lead via Resend
1. Deploy Edge Function:
   ```bash
   supabase functions deploy notify-lead --no-verify-jwt
   ```
2. Set secrets di Supabase Dashboard / CLI:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxx LEAD_NOTIFY_TO=dexsinfo@dexsdigital.com LEAD_NOTIFY_FROM="Dexs Digital <noreply@yourdomain.com>" WEBHOOK_SECRET=your-secret
   ```
3. Buka **Database → Webhooks → Create a new hook**:
   - Table: `public.leads`
   - Events: `Insert`
   - Type: `Supabase Edge Functions` → `notify-lead`
   - Header opsional: `x-webhook-secret: your-secret`
