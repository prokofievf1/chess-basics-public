create table public.chess_profiles (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  section text not null check (section in ('course','history','books')),
  revision bigint not null default 1 check (revision > 0),
  payload text not null check (octet_length(payload) <= 33554432),
  primary key (owner, section)
);
alter table public.chess_profiles enable row level security;
revoke all on public.chess_profiles from public, anon, authenticated;
grant select on public.chess_profiles to authenticated;
grant insert (section, payload) on public.chess_profiles to authenticated;
grant update (revision, payload) on public.chess_profiles to authenticated;
create policy read_own on public.chess_profiles for select to authenticated using ((select auth.uid()) = owner);
create policy insert_own on public.chess_profiles for insert to authenticated with check ((select auth.uid()) = owner);
create policy update_own on public.chess_profiles for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
