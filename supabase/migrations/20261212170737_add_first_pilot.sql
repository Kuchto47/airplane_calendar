insert into public.pilot (name)
values ('Kuchťo')
on conflict (name) do nothing;