# Apna TV — Control Panel (dashboard)

Next.js + Supabase admin panel for OTA updates, device activation (QR) and licensing.
Coffee/caramel theme matching the Apna TV app.

## Setup (one time)

1. **Install deps** (done): `npm install`
2. **Env**: `.env.local` already has the Supabase URL + keys. (`.env.local.example` is the template.)
3. **Database**: open Supabase → **SQL Editor** → **New query** → paste all of
   `supabase/schema.sql` → **Run**. Creates `app_versions`, `devices`, `profiles` + RLS.
4. **Admin user**: Supabase → **Authentication → Users → Add user** (email + password).
   Then SQL Editor: `update public.profiles set role='admin' where email='you@example.com';`

## Run

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

## Pages

- `/login` — admin/reseller sign-in (Supabase Auth)
- `/overview` — device + release stats
- `/versions` — publish a signed APK build → boxes get in-app "Update available"
- `/devices` — all boxes; activate (set portal + MAC) or revoke (kill switch)
- `/activation` — enter a box's pairing code (or open via QR `?code=`), set portal + MAC

## APIs the Android app calls (service-role, bypass RLS)

- `POST /api/device/register` → `{device_id, model?, sig_sha256?, app_version?}` ⇒ `{status, pairing_code}`
- `GET  /api/device/config?device_id=...` ⇒ `{status, server_url?, mac?}` (poll until activated)
- `GET  /api/version/check?version_code=N&device_id=...` ⇒ `{update_available, apk_url, force_update, ...}`

## Deploy later

- Dashboard → **Vercel** (free). Add the same env vars in Vercel project settings.
- APK file hosting → **Cloudflare R2 / Bunny CDN** (cheap egress for 10k downloads).
