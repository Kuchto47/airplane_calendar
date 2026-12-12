create table public.pilot (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name varchar(50) not null
);

create unique index pilot_name_lower_key on public.pilot (lower(name));

alter table public.pilot enable row level security;