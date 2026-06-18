-- ============================================================
-- Apna TV — Backend schema
-- Run this in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- ============================================================

-- ---------- app_versions : OTA updates ----------
create table if not exists public.app_versions (
  id            uuid primary key default gen_random_uuid(),
  version_code  integer not null,                 -- must increase each release
  version_name  text    not null,                 -- e.g. "1.4.0"
  apk_url       text    not null,                 -- where the APK is hosted (Storage/CDN)
  apk_size      bigint,
  changelog     text,
  force_update  boolean not null default false,   -- true = block app until updated
  is_published  boolean not null default false,   -- only published versions are offered
  created_at    timestamptz not null default now()
);
create index if not exists app_versions_code_idx on public.app_versions (version_code desc);

-- ---------- devices : every installed box ----------
create table if not exists public.devices (
  id            uuid primary key default gen_random_uuid(),
  device_id     text unique not null,             -- app-generated stable id (first boot)
  pairing_code  text unique,                      -- short code shown in QR (single-use)
  status        text not null default 'pending',  -- pending | activated | revoked
  server_url    text,                             -- portal URL (set by reseller on activation)
  mac           text,                             -- MAC (set by reseller on activation)
  app_version   integer,                          -- last reported version_code
  model         text,                             -- box model / hardware info
  sig_sha256    text,                             -- app signing cert hash (anti-clone)
  activated_at  timestamptz,
  last_seen     timestamptz,
  created_at    timestamptz not null default now(),
  owner         uuid references auth.users (id)   -- which reseller owns this device
);
create index if not exists devices_status_idx on public.devices (status);
create index if not exists devices_pairing_idx on public.devices (pairing_code);

-- ---------- profiles : admin / reseller roles ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  role       text not null default 'reseller',    -- admin | reseller
  name       text,
  created_at timestamptz not null default now()
);

-- auto-create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.devices      enable row level security;
alter table public.app_versions enable row level security;
alter table public.profiles     enable row level security;

-- helper: is current user an admin?
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- devices: admin sees all; reseller sees only own
drop policy if exists devices_select on public.devices;
create policy devices_select on public.devices for select to authenticated
  using (public.is_admin() or owner = auth.uid());

drop policy if exists devices_update on public.devices;
create policy devices_update on public.devices for update to authenticated
  using (public.is_admin() or owner = auth.uid());

drop policy if exists devices_insert on public.devices;
create policy devices_insert on public.devices for insert to authenticated
  with check (public.is_admin() or owner = auth.uid());

-- app_versions: everyone logged-in can read; only admin writes
drop policy if exists versions_select on public.app_versions;
create policy versions_select on public.app_versions for select to authenticated using (true);

drop policy if exists versions_write on public.app_versions;
create policy versions_write on public.app_versions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- profiles: read own (admin reads all)
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (public.is_admin() or id = auth.uid());

-- NOTE: the Android app talks through server-side API routes using the
-- service_role key (which bypasses RLS), so device register/activate/version-check
-- do NOT need anon policies. RLS above protects the human dashboard.
