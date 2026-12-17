-- Tabla de entrenos por usuario, con Row Level Security:
-- cada usuario solo puede ver y modificar sus propios entrenos.

create table if not exists public.runs (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at       timestamptz not null default now(),
  date             date not null,
  type             text not null check (type in ('Easy','Tempo','Intervals','Long','Recovery','RacePace','Race')),
  distance_km      numeric(6,2) not null check (distance_km > 0),
  duration_sec     integer not null check (duration_sec > 0),
  fatigue          smallint not null check (fatigue between 1 and 5),
  notes            text,
  pace_sec_per_km  integer not null,
  dp               integer not null
);

create index if not exists runs_user_date_idx on public.runs (user_id, date desc);

alter table public.runs enable row level security;

create policy "runs_select_own" on public.runs
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "runs_insert_own" on public.runs
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "runs_update_own" on public.runs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "runs_delete_own" on public.runs
  for delete to authenticated using ((select auth.uid()) = user_id);
