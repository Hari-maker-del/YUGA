-- Contact-form enquiries (written only by the server with the service role).
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  company text,
  project_type text not null,
  budget text not null,
  description text not null,
  contact_method text not null,
  phone text
);
alter table public.enquiries enable row level security;
-- No policies: anon/authenticated users can neither read nor write.
revoke all on public.enquiries from anon, authenticated;
