-- Spusť jednou v Supabase: SQL Editor → New query → vlož → Run
create table if not exists public.planner (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.planner enable row level security;
-- Každý vidí a mění jen svůj vlastní řádek
create policy "vlastni data - cteni"  on public.planner for select to authenticated using ((select auth.uid()) = user_id);
create policy "vlastni data - vlozeni" on public.planner for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "vlastni data - uprava" on public.planner for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Studijní portál (studium/) – stejný princip, vlastní tabulka
create table if not exists public.studium (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.studium enable row level security;
create policy "vlastni data - cteni"  on public.studium for select to authenticated using ((select auth.uid()) = user_id);
create policy "vlastni data - vlozeni" on public.studium for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "vlastni data - uprava" on public.studium for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
