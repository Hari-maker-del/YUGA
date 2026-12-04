-- Universe dashboards: gallery favourites + per-universe settings.

-- Favourites on curated (public) gallery designs. Gallery content itself is
-- versioned in the app (src/config/gallery.ts); only user state lives here.
create table if not exists public.gallery_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  design_id text not null check (char_length(design_id) between 3 and 120),
  universe text not null references public.universes (slug),
  created_at timestamptz not null default now(),
  primary key (user_id, design_id)
);
create index if not exists gallery_favorites_design_idx on public.gallery_favorites (design_id);
alter table public.gallery_favorites enable row level security;
drop policy if exists gallery_favorites_select_own on public.gallery_favorites;
drop policy if exists gallery_favorites_insert_own on public.gallery_favorites;
drop policy if exists gallery_favorites_delete_own on public.gallery_favorites;
create policy gallery_favorites_select_own on public.gallery_favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy gallery_favorites_insert_own on public.gallery_favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy gallery_favorites_delete_own on public.gallery_favorites for delete to authenticated using ((select auth.uid()) = user_id);

-- Public popularity for "Trending": aggregate counts only, never user ids.
create or replace function public.gallery_favorite_counts(p_universe text)
returns table (design_id text, favorites bigint)
language sql stable security definer set search_path = '' as $$
  select f.design_id, count(*)::bigint
  from public.gallery_favorites f
  where f.universe = p_universe
  group by f.design_id;
$$;
revoke execute on function public.gallery_favorite_counts(text) from public;
grant execute on function public.gallery_favorite_counts(text) to anon, authenticated, service_role;

-- Universe-specific settings (defaults for Create and Editor).
create table if not exists public.user_universe_settings (
  user_id uuid not null references auth.users (id) on delete cascade,
  universe text not null references public.universes (slug),
  default_category text check (char_length(default_category) <= 60),
  default_aspect text check (default_aspect in ('1:1', '3:4', '4:3', '16:9')),
  default_project_id uuid references public.projects (id) on delete set null,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, universe)
);
alter table public.user_universe_settings enable row level security;
drop policy if exists uus_select_own on public.user_universe_settings;
drop policy if exists uus_insert_own on public.user_universe_settings;
drop policy if exists uus_update_own on public.user_universe_settings;
drop policy if exists uus_delete_own on public.user_universe_settings;
create policy uus_select_own on public.user_universe_settings for select to authenticated using ((select auth.uid()) = user_id);
create policy uus_insert_own on public.user_universe_settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy uus_update_own on public.user_universe_settings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy uus_delete_own on public.user_universe_settings for delete to authenticated using ((select auth.uid()) = user_id);
