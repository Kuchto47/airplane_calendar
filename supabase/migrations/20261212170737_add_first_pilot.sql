insert into public.pilots (name)
values ('Kuchťo')
on conflict (name) do nothing;