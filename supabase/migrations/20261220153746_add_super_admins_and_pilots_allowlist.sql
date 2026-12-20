create table public.super_admins (
  user_id text primary key
);

alter table public.super_admins enable row level security;

create table public.pilot_allowlist (
  user_id text primary key,
  pilot_id uuid references public.pilot (id)
);

alter table public.pilot_allowlist enable row level security;

create index pilot_allowlist_pilot_id_idx on public.pilot_allowlist (pilot_id);