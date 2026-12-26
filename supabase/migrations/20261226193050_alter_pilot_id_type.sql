alter table public.pilot_allowlist
  drop constraint pilot_allowlist_pilot_id_fkey;

alter table public.pilot
  alter column id drop default;

alter table public.pilot
  alter column id type text using id::text;

alter table public.pilot_allowlist
  alter column pilot_id type text using pilot_id::text;

alter table public.pilot_allowlist
  add constraint pilot_allowlist_pilot_id_fkey
  foreign key (pilot_id) references public.pilot (id);