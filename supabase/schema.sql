-- Arabanda yer var mı? — Supabase şeması
-- Supabase panelinde SQL Editor > New query'ye yapıştırıp Run de.
-- Birden fazla kez çalıştırmak güvenli.

create extension if not exists pgcrypto;

-- Bir araba ilanı: o gün kimin arabası, kaçta çıkıyor, hangi koltuklar açık
create table if not exists public.rides (
  id              uuid primary key default gen_random_uuid(),
  day             date not null,
  owner_id        text not null,
  owner_name      text not null check (char_length(owner_name) between 1 and 60),
  owner_initials  text not null check (char_length(owner_initials) between 1 and 3),
  owner_role      text check (owner_role is null or char_length(owner_role) <= 80),
  color           text not null,
  leaves_at       text not null check (leaves_at ~ '^[0-2][0-9]:[0-5][0-9]$'),
  direction       text not null check (char_length(direction) between 1 and 40),
  gate            text check (gate is null or char_length(gate) <= 40),
  open_seats      smallint[] not null default '{}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (day, owner_id)                      -- kişi başı günde bir ilan
);

-- Bir koltuk rezervasyonu
create table if not exists public.reservations (
  id                  uuid primary key default gen_random_uuid(),
  ride_id             uuid not null references public.rides(id) on delete cascade,
  day                 date not null,
  seat                smallint not null check (seat between 0 and 3),
  passenger_id        text not null,
  passenger_name      text not null check (char_length(passenger_name) between 1 and 60),
  passenger_initials  text not null check (char_length(passenger_initials) between 1 and 3),
  passenger_color     text not null,
  created_at          timestamptz not null default now(),
  unique (ride_id, seat),                     -- bir koltuğa tek kişi: ilk gelen alır
  unique (day, passenger_id)                  -- kişi başı günde bir koltuk
);

create index if not exists rides_day_idx on public.rides (day);
create index if not exists reservations_day_idx on public.reservations (day);

-- Rezervasyon kuralları: koltuk açık olmalı, kendi arabana yer ayıramazsın,
-- gün her zaman ilanın gününden gelir.
create or replace function public.check_reservation()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  r public.rides;
begin
  select * into r from public.rides where id = new.ride_id;
  if not found then
    raise exception 'ride_not_found';
  end if;
  if not (new.seat = any (r.open_seats)) then
    raise exception 'seat_not_open';
  end if;
  if r.owner_id = new.passenger_id then
    raise exception 'own_car';
  end if;
  new.day := r.day;
  return new;
end;
$$;

drop trigger if exists reservations_check on public.reservations;
create trigger reservations_check
  before insert or update on public.reservations
  for each row execute function public.check_reservation();

-- Row Level Security
-- İlk sürüm: giriş yok, uygulamayı açan herkes okuyup yazabilir.
-- Sonraki adım: Supabase anonim girişi + owner_id = auth.uid() kuralları.
alter table public.rides enable row level security;
alter table public.reservations enable row level security;

drop policy if exists "rides_select" on public.rides;
drop policy if exists "rides_insert" on public.rides;
drop policy if exists "rides_update" on public.rides;
drop policy if exists "rides_delete" on public.rides;
create policy "rides_select" on public.rides for select using (true);
create policy "rides_insert" on public.rides for insert with check (true);
create policy "rides_update" on public.rides for update using (true) with check (true);
create policy "rides_delete" on public.rides for delete using (true);

drop policy if exists "reservations_select" on public.reservations;
drop policy if exists "reservations_insert" on public.reservations;
drop policy if exists "reservations_update" on public.reservations;
drop policy if exists "reservations_delete" on public.reservations;
create policy "reservations_select" on public.reservations for select using (true);
create policy "reservations_insert" on public.reservations for insert with check (true);
create policy "reservations_update" on public.reservations for update using (true) with check (true);
create policy "reservations_delete" on public.reservations for delete using (true);

-- Gerçek zamanlı güncellemeler (biri koltuğu kapınca herkesin ekranı yenilensin)
alter table public.rides replica identity full;
alter table public.reservations replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rides'
  ) then
    alter publication supabase_realtime add table public.rides;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reservations'
  ) then
    alter publication supabase_realtime add table public.reservations;
  end if;
end;
$$;
