create extension if not exists pgcrypto;

create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  photo_url text not null default '',
  price text not null default '',
  venue text not null default '',
  mode text not null default 'Offline' check (mode in ('Offline', 'Online')),
  advantages text[] not null default '{}',
  map_link text not null default '',
  description text not null default '',
  timing text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.workshop_bookings (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid references public.workshops(id) on delete set null,
  workshop_title text not null,
  name text not null,
  mobile text not null,
  email text not null default '',
  participants integer not null default 1 check (participants > 0),
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.appointment_bookings (
  id uuid primary key default gen_random_uuid(),
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.makeover_settings (
  id boolean primary key default true check (id),
  pricing jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.makeover_settings (id, pricing)
values (
  true,
  '[
    {"title":"Party Makeup","options":[{"label":"HD (senior artist)","price":"₹3,500"},{"label":"Airbrush (Keshav Gupta)","price":"₹5,500"},{"label":"Celebrity (Keshav Gupta)","price":"₹7,500"}]},
    {"title":"Colourful Makeup","options":[{"label":"HD (senior artist)","price":"₹7,000"},{"label":"Airbrush (Keshav Gupta)","price":"₹10,000"},{"label":"Celebrity (Keshav Gupta)","price":"₹15,000"}]},
    {"title":"Cocktail Makeup","options":[{"label":"HD (senior artist)","price":"₹8,000"},{"label":"Airbrush (Keshav Gupta)","price":"₹12,000"},{"label":"Celebrity (Keshav Gupta)","price":"₹17,000"}]},
    {"title":"Bridal Makeup","options":[{"label":"HD Bridal (senior artist)","price":"₹15,000"},{"label":"Airbrush (Keshav Gupta)","price":"₹25,000"},{"label":"Celebrity (Keshav Gupta)","price":"₹35,000"}]},
    {"title":"Reception Bride","options":[{"label":"HD Bridal (senior artist)","price":"₹10,000"},{"label":"Airbrush (Keshav Gupta)","price":"₹20,000"},{"label":"Celebrity (Keshav Gupta)","price":"₹30,000"}]},
    {"title":"Engagement Bride","options":[{"label":"HD Bridal (senior artist)","price":"₹10,000"},{"label":"Airbrush (Keshav Gupta)","price":"₹20,000"},{"label":"Celebrity (Keshav Gupta)","price":"₹30,000"}]},
    {"title":"Groom Makeup","options":[{"label":"HD (senior artist)","price":"₹3,500"},{"label":"Airbrush (Keshav Gupta)","price":"₹5,500"},{"label":"Celebrity (Keshav Gupta)","price":"₹7,500"}]},
    {"title":"Hairstyles","options":[{"label":"Basic hairstyle","price":"₹1,000–₹3,000"},{"label":"Advanced hairstyle","price":"₹2,000–₹5,000"}]}
  ]'::jsonb
)
on conflict (id) do nothing;

alter table public.workshops enable row level security;
alter table public.workshop_bookings enable row level security;
alter table public.appointment_bookings enable row level security;
alter table public.makeover_settings enable row level security;

grant select on public.workshops to anon, authenticated;
grant insert, update, delete on public.workshops to authenticated;
grant insert on public.workshop_bookings, public.appointment_bookings to anon, authenticated;
grant select, update, delete on public.workshop_bookings, public.appointment_bookings to authenticated;
grant select on public.makeover_settings to anon, authenticated;
grant update on public.makeover_settings to authenticated;

drop policy if exists "Public can read published workshops" on public.workshops;
create policy "Public can read published workshops"
  on public.workshops for select to anon, authenticated
  using (published or (auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin manages workshops" on public.workshops;
create policy "Admin manages workshops"
  on public.workshops for all to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Public can submit workshop enquiries" on public.workshop_bookings;
create policy "Public can submit workshop enquiries"
  on public.workshop_bookings for insert to anon, authenticated
  with check (
    length(trim(name)) between 1 and 120
    and length(trim(mobile)) between 8 and 32
    and length(trim(workshop_title)) between 1 and 200
    and participants between 1 and 100
  );

drop policy if exists "Admin can read workshop enquiries" on public.workshop_bookings;
create policy "Admin can read workshop enquiries"
  on public.workshop_bookings for select to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin can update workshop enquiries" on public.workshop_bookings;
create policy "Admin can update workshop enquiries"
  on public.workshop_bookings for update to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin can delete workshop enquiries" on public.workshop_bookings;
create policy "Admin can delete workshop enquiries"
  on public.workshop_bookings for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Public can submit appointment enquiries" on public.appointment_bookings;
create policy "Public can submit appointment enquiries"
  on public.appointment_bookings for insert to anon, authenticated
  with check (length(trim(summary)) between 1 and 5000);

drop policy if exists "Admin can read appointment enquiries" on public.appointment_bookings;
create policy "Admin can read appointment enquiries"
  on public.appointment_bookings for select to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin can delete appointment enquiries" on public.appointment_bookings;
create policy "Admin can delete appointment enquiries"
  on public.appointment_bookings for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Public can read pricing" on public.makeover_settings;
create policy "Public can read pricing"
  on public.makeover_settings for select to anon, authenticated
  using (id);

drop policy if exists "Admin can update pricing" on public.makeover_settings;
create policy "Admin can update pricing"
  on public.makeover_settings for update to authenticated
  using ((auth.jwt() ->> 'email') = 'keshav@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'keshav@gmail.com');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('workshop-images', 'workshop-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

drop policy if exists "Public can view workshop photos" on storage.objects;
create policy "Public can view workshop photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'workshop-images');

drop policy if exists "Admin can upload workshop photos" on storage.objects;
create policy "Admin can upload workshop photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'workshop-images' and (auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin can update workshop photos" on storage.objects;
create policy "Admin can update workshop photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'workshop-images' and (auth.jwt() ->> 'email') = 'keshav@gmail.com')
  with check (bucket_id = 'workshop-images' and (auth.jwt() ->> 'email') = 'keshav@gmail.com');

drop policy if exists "Admin can delete workshop photos" on storage.objects;
create policy "Admin can delete workshop photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'workshop-images' and (auth.jwt() ->> 'email') = 'keshav@gmail.com');
