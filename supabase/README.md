# Supabase Backend Setup — Dexs Digital

Panduan lengkap untuk menghubungkan website Dexs Digital ke Supabase PostgreSQL, Storage, Auth Admin (RBAC), dan Edge Functions notifikasi email via Resend.

> Selama `.env.local` belum diisi (`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`), frontend otomatis berjalan dalam mode fallback lokal memakai `src/data/*.ts`.

---

## 1. Buat Project Supabase
1. Login ke [Supabase Dashboard](https://supabase.com/dashboard) lalu klik **New project**.
2. Catat **Project URL** dan **anon public key** di **Project Settings → API**.

---

## 2. Jalankan Skema, RLS, Storage & Seed
Buka **SQL Editor** di Supabase Dashboard, lalu jalankan berturut-turut file di `supabase/migrations/` (`001_initial_schema.sql` sampai `024_insight_newsletter_notifications.sql`), dilanjutkan `supabase/seed.sql`.

---

## 3. Buat Akun Super Admin Pertama & Kelola Pengguna (RBAC)
1. Buka **Authentication → Users → Add user** di Supabase Dashboard dan buat user Super Admin dengan email & password.
2. Salin `User UID` dan jalankan SQL berikut di **SQL Editor** (ganti placeholder dengan UID dan email Anda):

```sql
INSERT INTO public.admin_users (user_id, email, full_name, job_title, role, is_active, permissions)
VALUES (
  '<USER_UUID_DARI_AUTH_USERS>',
  'admin@dexsdigital.com',
  'Owner',
  'Owner / Super Admin',
  'super_admin',
  true,
  '["overview","leads","projects","services","insights","pages","media","settings","users"]'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;
```

3. Deploy Edge Function kelola pengguna tim:
   ```bash
   supabase functions deploy manage-admin-users --no-verify-jwt
   ```
   Setelah aktif, penambahan akun karyawan baru, pengaturan hak akses, reset kata sandi, dan penonaktifan akun dilakukan langsung dari Admin Dashboard (`/admin/users`).

---

## 4. Isi `.env.local` di Project Root
Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

Restart `pnpm dev`. Saat form `/contact`, Quick Brief `/about`, atau **Digital Brief (Newsletter)** di Beranda disubmit, data tersimpan ke tabel `public.leads` dengan `lead_source` otomatis (`'contact'` atau `'newsletter'`).

---

## 5. Deploy Notifikasi Email Lead Contact (`notify-lead`)
Edge Function `notify-lead` mengirim email notifikasi ke admin setiap ada pesan masuk baru di `public.leads`. Tujuan email dibaca dari **Admin Dashboard → Pengaturan Situs → Email Penerima Pesan Kontak / Leads** (`site_settings.lead_notify_email`), fallback ke `site_settings.contact_email`, lalu secret `LEAD_NOTIFY_TO`.

1. Deploy Edge Function:
   ```bash
   supabase functions deploy notify-lead --no-verify-jwt
   ```
2. Set secrets di Supabase Dashboard / CLI:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxx LEAD_NOTIFY_FROM="Dexs Digital <noreply@dexsdigital.com>" LEAD_NOTIFY_TO=dexsinfo@dexsdigital.com WEBHOOK_SECRET=your-secret
   ```
3. Buka **Database → Webhooks → Create a new hook**:
   - Table: `public.leads`
   - Events: `Insert`
   - Type: `Supabase Edge Functions` → `notify-lead`
   - Header opsional: `x-webhook-secret: your-secret`

---

## 6. Deploy Notifikasi Email Artikel Insight ke Subscriber (`notify-insight-subscribers`)
Edge Function `notify-insight-subscribers` mengirimkan pengumuman artikel baru ke seluruh **Pelanggan Newsletter** aktif (`lead_source = 'newsletter'`, belum diarsipkan / belum berhenti berlangganan) **1 kali saat pertama kali artikel berstatus `published`** (`newsletter_sent_at IS NULL`), atau saat Admin menekan tombol **"Kirim Info Artikel ke Newsletter Sekarang"** di `/admin/insights`.

> **PENTING — Wajib Domain Email Terverifikasi di Resend:**
> Untuk mengirim email ke alamat subscriber publik, akun [Resend](https://resend.com) **wajib memverifikasi domain pengirim sendiri** (contoh `dexsdigital.com` di menu **Resend → Domains**, isi DNS TXT/DKIM/SPF) dan mengatur secret **`LEAD_NOTIFY_FROM`** ke alamat domain tersebut (misal `"Dexs Digital <noreply@dexsdigital.com>"`).
> Jika masih menggunakan alamat sandbox bawaan `onboarding@resend.dev`, Resend hanya mengizinkan pengiriman ke email milik akun Resend Anda sendiri dan akan menolak email ke subscriber publik.

1. Deploy Edge Function:
   ```bash
   supabase functions deploy notify-insight-subscribers --no-verify-jwt
   ```
2. Pastikan secret berikut sudah terpasang di **Supabase → Edge Functions → Secrets**:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxx LEAD_NOTIFY_FROM="Dexs Digital <noreply@dexsdigital.com>" SITE_URL="https://dexsdigital.com" WEBHOOK_SECRET=your-secret
   ```
3. Buat **Database Webhook** agar artikel baru yang langsung dipublish (atau draft yang diubah menjadi `published`) otomatis terkirim:
   - Buka **Database → Webhooks → Create a new hook**
   - Name: `notify_insight_subscribers`
   - Table: `public.insights`
   - Events: **`Insert`** dan **`Update`** (centang keduanya)
   - Type: `Supabase Edge Functions` → **`notify-insight-subscribers`**
   - Header opsional (bila `WEBHOOK_SECRET` diisi): `x-webhook-secret: your-secret`
   - Karena kolom `insights.newsletter_sent_at` otomatis terisi setelah pengiriman pertama, mengedit typo atau SEO artikel yang sudah publish **tidak** akan mengirim ulang email ke subscriber.
