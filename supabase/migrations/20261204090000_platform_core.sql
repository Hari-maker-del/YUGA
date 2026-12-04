-- ═══════════════════════════════════════════════════════════════════════
-- YUGA platform core — five universes, projects, creations, generation
-- jobs, server-controlled credits, notifications, payments.
-- Additive: keeps existing users, profiles, credit_accounts (the wallet),
-- credit_transactions, subscriptions and designs.
-- ═══════════════════════════════════════════════════════════════════════

-- ── 0. Close the credit-minting hole in the legacy functions ───────────
-- Legacy refund/reserve RPCs were callable by any signed-in user (a user
-- could refund themselves indefinitely). Only the server may move credits.
revoke execute on function public.refund_design_credit(uuid, text) from public, anon, authenticated;
revoke execute on function public.reserve_design_credit(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ── 1. Universes ───────────────────────────────────────────────────────
create table if not exists public.universes (
  slug text primary key,
  name text not null,
  motto text not null,
  sort smallint not null unique
);
insert into public.universes (slug, name, motto, sort) values
  ('fashion', 'Fashion', 'The art of expression', 1),
  ('architecture', 'Architecture', 'The art of space', 2),
  ('accessories', 'Accessories', 'The art of detail', 3),
  ('interior', 'Interior', 'The art of living', 4),
  ('digital', 'Digital', 'The art of digital creation', 5)
on conflict (slug) do update set name = excluded.name, motto = excluded.motto, sort = excluded.sort;
alter table public.universes enable row level security;
drop policy if exists universes_read on public.universes;
create policy universes_read on public.universes for select to anon, authenticated using (true);

-- ── 2. updated_at helper ───────────────────────────────────────────────
create or replace function public.yuga_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

-- ── 3. Projects (also serve as collections) ────────────────────────────
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  universe text references public.universes (slug),          -- null = cross-universe project
  name text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_user_idx on public.projects (user_id, updated_at desc);
alter table public.projects enable row level security;
drop policy if exists projects_select_own on public.projects;
drop policy if exists projects_insert_own on public.projects;
drop policy if exists projects_update_own on public.projects;
drop policy if exists projects_delete_own on public.projects;
create policy projects_select_own on public.projects for select to authenticated using ((select auth.uid()) = user_id);
create policy projects_insert_own on public.projects for insert to authenticated with check ((select auth.uid()) = user_id);
create policy projects_update_own on public.projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy projects_delete_own on public.projects for delete to authenticated using ((select auth.uid()) = user_id);
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.yuga_touch_updated_at();

-- ── 4. Uploaded reference assets (private storage) ─────────────────────
create table if not exists public.uploaded_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);
create index if not exists uploaded_assets_user_idx on public.uploaded_assets (user_id, created_at desc);
alter table public.uploaded_assets enable row level security;
drop policy if exists uploaded_assets_select_own on public.uploaded_assets;
drop policy if exists uploaded_assets_delete_own on public.uploaded_assets;
create policy uploaded_assets_select_own on public.uploaded_assets for select to authenticated using ((select auth.uid()) = user_id);
create policy uploaded_assets_delete_own on public.uploaded_assets for delete to authenticated using ((select auth.uid()) = user_id);

-- ── 5. Generation jobs (written only by the server) ────────────────────
create table if not exists public.generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  universe text not null references public.universes (slug),
  output text not null check (output in ('image', 'plan')),
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  idempotency_key uuid not null,
  params jsonb not null default '{}'::jsonb,
  cost integer not null check (cost >= 0),
  provider text,
  model text,
  error text,
  creation_id uuid,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  unique (user_id, idempotency_key)
);
create index if not exists generation_jobs_user_idx on public.generation_jobs (user_id, created_at desc);
alter table public.generation_jobs enable row level security;
drop policy if exists generation_jobs_select_own on public.generation_jobs;
create policy generation_jobs_select_own on public.generation_jobs for select to authenticated using ((select auth.uid()) = user_id);

-- ── 6. Creations (results; written by the server, curated by the user) ──
create table if not exists public.creations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  universe text not null references public.universes (slug),
  output text not null check (output in ('image', 'plan')),
  category text,
  title text not null check (char_length(title) between 1 and 160),
  prompt text not null,
  options jsonb not null default '{}'::jsonb,
  storage_path text,                       -- private bucket path for images
  plan jsonb,                              -- structured plan for Digital
  source_creation_id uuid references public.creations (id) on delete set null,
  source_asset_id uuid references public.uploaded_assets (id) on delete set null,
  job_id uuid references public.generation_jobs (id) on delete set null,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((output = 'image' and storage_path is not null) or (output = 'plan' and plan is not null))
);
create index if not exists creations_user_idx on public.creations (user_id, created_at desc);
create index if not exists creations_user_universe_idx on public.creations (user_id, universe, created_at desc);
create index if not exists creations_project_idx on public.creations (project_id);
create index if not exists creations_search_idx on public.creations using gin (to_tsvector('simple', title || ' ' || prompt));
alter table public.creations enable row level security;
drop policy if exists creations_select_own on public.creations;
drop policy if exists creations_update_own on public.creations;
drop policy if exists creations_delete_own on public.creations;
create policy creations_select_own on public.creations for select to authenticated using ((select auth.uid()) = user_id);
create policy creations_update_own on public.creations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy creations_delete_own on public.creations for delete to authenticated using ((select auth.uid()) = user_id);
-- Users may only curate metadata, never rewrite results.
revoke insert, update on public.creations from anon, authenticated;
grant update (title, project_id, is_favorite) on public.creations to authenticated;
drop trigger if exists creations_touch on public.creations;
create trigger creations_touch before update on public.creations for each row execute function public.yuga_touch_updated_at();

alter table public.generation_jobs drop constraint if exists generation_jobs_creation_fk;
alter table public.generation_jobs add constraint generation_jobs_creation_fk
  foreign key (creation_id) references public.creations (id) on delete set null;

-- A project must belong to the creation's owner.
create or replace function public.yuga_check_creation_project() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.project_id is not null and not exists (
    select 1 from public.projects p where p.id = new.project_id and p.user_id = new.user_id
  ) then raise exception 'Project not found'; end if;
  return new;
end; $$;
drop trigger if exists creations_project_owner on public.creations;
create trigger creations_project_owner before insert or update of project_id on public.creations
  for each row execute function public.yuga_check_creation_project();

-- ── 7. Credit ledger: idempotent, server-only ──────────────────────────
alter table public.credit_transactions add column if not exists job_id uuid references public.generation_jobs (id) on delete set null;
alter table public.credit_transactions add column if not exists kind text;
create unique index if not exists credit_transactions_job_kind_uniq
  on public.credit_transactions (job_id, kind) where job_id is not null;

-- Reserve credits for a job. Returns false when the balance is too low.
-- Re-reserving the same job is a no-op (returns true): never double-charges.
create or replace function public.yuga_reserve_credits(p_user_id uuid, p_job_id uuid, p_amount integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_balance integer;
begin
  if p_amount < 0 then raise exception 'Invalid amount'; end if;
  if exists (select 1 from public.credit_transactions where job_id = p_job_id and kind = 'reserve') then
    return true;
  end if;
  select balance into v_balance from public.credit_accounts where user_id = p_user_id for update;
  if v_balance is null or v_balance < p_amount then return false; end if;
  update public.credit_accounts set balance = balance - p_amount, updated_at = now() where user_id = p_user_id;
  insert into public.credit_transactions (user_id, amount, reason, reference_id, job_id, kind)
  values (p_user_id, -p_amount, 'AI generation', p_job_id::text, p_job_id, 'reserve');
  return true;
end; $$;

-- Refund a failed job exactly once. Only failed jobs with a reserve are refunded.
create or replace function public.yuga_refund_credits(p_job_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid; v_amount integer;
begin
  select t.user_id, -t.amount into v_user, v_amount
  from public.credit_transactions t
  join public.generation_jobs j on j.id = t.job_id
  where t.job_id = p_job_id and t.kind = 'reserve' and j.status = 'failed';
  if v_user is null then return false; end if;
  insert into public.credit_transactions (user_id, amount, reason, reference_id, job_id, kind)
  values (v_user, v_amount, 'Refund: generation failed', p_job_id::text, p_job_id, 'refund')
  on conflict do nothing;
  if not found then return false; end if;
  update public.credit_accounts set balance = balance + v_amount, updated_at = now() where user_id = v_user;
  return true;
end; $$;

revoke execute on function public.yuga_reserve_credits(uuid, uuid, integer) from public, anon, authenticated;
revoke execute on function public.yuga_refund_credits(uuid) from public, anon, authenticated;
grant execute on function public.yuga_reserve_credits(uuid, uuid, integer) to service_role;
grant execute on function public.yuga_refund_credits(uuid) to service_role;

-- ── 8. Subscriptions: plan catalogue ───────────────────────────────────
alter table public.subscriptions drop constraint if exists subscriptions_plan_code_check;
alter table public.subscriptions add constraint subscriptions_plan_code_check
  check (plan_code in ('free', 'creator', 'professional', 'business', 'studio'));

-- ── 9. Payments (written only by verified webhooks) ────────────────────
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null,
  provider_payment_id text not null,
  amount_minor bigint not null check (amount_minor >= 0),
  currency text not null,
  status text not null check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  credits integer not null default 0,
  plan_code text,
  created_at timestamptz not null default now(),
  unique (provider, provider_payment_id)
);
alter table public.payments enable row level security;
drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments for select to authenticated using ((select auth.uid()) = user_id);

-- ── 10. Notifications ──────────────────────────────────────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists notifications_select_own on public.notifications;
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_select_own on public.notifications for select to authenticated using ((select auth.uid()) = user_id);
create policy notifications_update_own on public.notifications for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ── 11. Private storage ────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('yuga-private', 'yuga-private', false, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "yuga_private_read_own" on storage.objects;
create policy "yuga_private_read_own" on storage.objects for select to authenticated
  using (bucket_id = 'yuga-private' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- The legacy public bucket held no objects; make it private.
update storage.buckets set public = false where id = 'yuga-designs';
drop policy if exists "Public read YUGA generated designs" on storage.objects;

-- ── 12. Carry legacy designs into creations ────────────────────────────
-- (Legacy designs without a stored image cannot become image creations;
-- they are kept untouched in public.designs.)
insert into public.creations (user_id, universe, output, category, title, prompt, options, storage_path, created_at)
select d.user_id,
       case lower(d.world) when 'interiors' then 'interior' else lower(d.world) end,
       'image', null, d.title, d.prompt, jsonb_build_object('legacyStyle', d.style),
       regexp_replace(d.image_url, '^.*/yuga-designs/', 'legacy/'), d.created_at
from public.designs d
where d.image_url is not null
  and lower(d.world) in ('fashion', 'architecture', 'accessories', 'interiors', 'interior')
  and not exists (select 1 from public.creations c where c.user_id = d.user_id and c.created_at = d.created_at and c.title = d.title);
