-- ============================================================================
-- LeadFlow — initial schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user (auto-created by trigger below)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Auto-create a profile whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- user_config: per-user API keys (encrypted at rest) + personalization
-- ---------------------------------------------------------------------------
create table if not exists public.user_config (
  user_id uuid primary key references auth.users (id) on delete cascade,
  apify_key text,
  anymailfinder_key text,
  instantly_key text,
  anthropic_key text,
  openai_key text,
  first_line_prompt text not null default '',
  use_web_context boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_config enable row level security;

create policy "user_config_select_own" on public.user_config
  for select using (auth.uid() = user_id);
create policy "user_config_insert_own" on public.user_config
  for insert with check (auth.uid() = user_id);
create policy "user_config_update_own" on public.user_config
  for update using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- scrape_jobs: one row per scrape "order"
-- ---------------------------------------------------------------------------
create table if not exists public.scrape_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  source text not null default 'leads_finder',
  status text not null default 'pending',
  input_params jsonb not null default '{}'::jsonb,
  lead_count integer not null default 0,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists scrape_jobs_user_created_idx
  on public.scrape_jobs (user_id, created_at desc);

alter table public.scrape_jobs enable row level security;

create policy "scrape_jobs_select_own" on public.scrape_jobs
  for select using (auth.uid() = user_id);
create policy "scrape_jobs_insert_own" on public.scrape_jobs
  for insert with check (auth.uid() = user_id);
create policy "scrape_jobs_update_own" on public.scrape_jobs
  for update using (auth.uid() = user_id);
create policy "scrape_jobs_delete_own" on public.scrape_jobs
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- leads: rows belonging to a scrape job
-- ---------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.scrape_jobs (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  title text not null default '',
  company text not null default '',
  domain text not null default '',
  linkedin_url text,
  email text,
  email_status text not null default 'not_found',
  personalization text,
  raw jsonb,
  created_at timestamptz not null default now()
);

create index if not exists leads_job_idx on public.leads (job_id);

alter table public.leads enable row level security;

-- A lead is visible/mutable only if its parent job belongs to the user.
create policy "leads_select_own" on public.leads
  for select using (
    exists (
      select 1 from public.scrape_jobs j
      where j.id = leads.job_id and j.user_id = auth.uid()
    )
  );
create policy "leads_insert_own" on public.leads
  for insert with check (
    exists (
      select 1 from public.scrape_jobs j
      where j.id = leads.job_id and j.user_id = auth.uid()
    )
  );
