-- ============================================================
-- মানবতার বন্ধন ব্লাড সার্কেল সোসাইটি, নওগাঁ — Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. DONORS --------------------------------------------------
create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  user_id text unique not null,            -- MB-1001, MB-1002 ...
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  age int,
  blood_group text not null check (blood_group in ('O+','O-','A+','A-','B+','B-','AB+','AB-')),
  thana text not null,
  village text,
  house text,
  phone text not null,
  total_donations int not null default 0,
  last_donation_date date,
  created_at timestamptz not null default now()
);

-- 2. LEDGER (income + expense) --------------------------------
create table if not exists public.ledger (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income','expense')),
  amount numeric not null check (amount > 0),
  donor_name text,
  phone text,
  method text,                             -- bikash | nagad | bank | cash
  trx_id text,
  note text,
  created_at timestamptz not null default now()
);

-- 3. PAYMENT SETTINGS (single row, id = 1) --------------------
create table if not exists public.payment_settings (
  id int primary key default 1 check (id = 1),
  complaint_phone text,
  bikash_number text,
  bikash_type text default 'পার্সোনাল',
  bikash_instructions text,
  nagad_number text,
  nagad_type text default 'পার্সোনাল',
  nagad_instructions text,
  bank_name text,
  bank_account_name text,
  bank_account_number text,
  bank_branch text,
  bank_instructions text,
  updated_at timestamptz not null default now()
);
insert into public.payment_settings (id) values (1) on conflict do nothing;

-- 4. VOLUNTEERS ------------------------------------------------
create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  thana text not null,
  village text,
  age int,
  occupation text,
  motivation text,
  created_at timestamptz not null default now()
);

-- 5. COMPLAINTS -------------------------------------------------
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  name text,
  phone text,
  subject text,
  message text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. PROGRAM PHOTOS ---------------------------------------------
create table if not exists public.program_photos (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  storage_path text,
  uploaded_by text,
  created_at timestamptz not null default now()
);

-- 7. STORAGE BUCKET ---------------------------------------------
insert into storage.buckets (id, name, public) values ('program-images','program-images', true)
on conflict (id) do nothing;

-- 8. ADMIN HELPER (set your admin email below!) ------------------
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select coalesce(auth.email() in ('admin@example.com'), false);
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.donors enable row level security;
alter table public.ledger enable row level security;
alter table public.payment_settings enable row level security;
alter table public.volunteers enable row level security;
alter table public.complaints enable row level security;
alter table public.program_photos enable row level security;

-- donors: public read; insert only for authenticated (own signup); update own or admin
create policy "donors_select" on public.donors for select using (true);
create policy "donors_insert" on public.donors for insert to authenticated with check (true);
create policy "donors_update_own" on public.donors for update using (auth.uid() = auth_user_id or public.is_admin());

-- ledger: public read; public income submissions; expenses only admin
create policy "ledger_select" on public.ledger for select using (true);
create policy "ledger_income_insert" on public.ledger for insert with check (type = 'income');
create policy "ledger_admin_insert" on public.ledger for insert to authenticated with check (public.is_admin());
create policy "ledger_admin_delete" on public.ledger for delete using (public.is_admin());

-- payment_settings: public read, admin update
create policy "ps_select" on public.payment_settings for select using (true);
create policy "ps_admin_update" on public.payment_settings for update using (public.is_admin());

-- volunteers: public read + public registration
create policy "vol_select" on public.volunteers for select using (true);
create policy "vol_insert" on public.volunteers for insert with check (true);

-- complaints: public submit; admin read
create policy "cmp_insert" on public.complaints for insert with check (true);
create policy "cmp_admin_select" on public.complaints for select using (public.is_admin());

-- program_photos: public read; authenticated upload; admin delete
create policy "pp_select" on public.program_photos for select using (true);
create policy "pp_insert" on public.program_photos for insert to authenticated with check (true);
create policy "pp_admin_delete" on public.program_photos for delete using (public.is_admin());

-- storage: public read
create policy "storage_read" on storage.objects for select using (bucket_id = 'program-images');
create policy "storage_upload" on storage.objects for insert to authenticated with check (bucket_id = 'program-images');
create policy "storage_delete" on storage.objects for delete using (public.is_admin());

-- ============================================================
-- 9. TABLE GRANTS (required on newer Supabase projects!)
-- RLS policies above decide WHO can do WHAT; these grants let
-- the anon/authenticated roles touch the tables at all.
-- ============================================================
grant usage on schema public to anon, authenticated;

grant select on public.donors, public.ledger, public.payment_settings,
  public.volunteers, public.program_photos to anon, authenticated;
grant insert on public.donors, public.complaints, public.volunteers, public.ledger to anon, authenticated;
grant update, delete on public.donors, public.ledger to authenticated;
grant update on public.payment_settings, public.program_photos to authenticated;
grant delete on public.complaints, public.program_photos to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

alter default privileges in schema public
  grant select on tables to anon, authenticated;
