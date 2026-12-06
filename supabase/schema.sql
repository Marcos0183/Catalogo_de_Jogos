-- Tabela opcional para persistência relacional da Lista de Desejos no Supabase.
-- Execute este script no SQL Editor do projeto Supabase.
-- Caso a tabela ainda não exista, a aplicação utiliza fallback automático em auth.users (user_metadata).

create table if not exists public.wishlist_games (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id integer not null,
  title text not null,
  genre text not null default 'Jogo',
  tag text not null default 'Destaque',
  rating text not null default 'N/A',
  platforms text[] not null default array['Multi'],
  price text not null default 'Catálogo',
  is_free boolean not null default false,
  cover_gradient text not null default 'linear-gradient(135deg, #312e81, #701a75)',
  background_image text,
  status text not null default 'Quero jogar' constraint wishlist_games_status_check check (status in ('Quero jogar', 'Jogando', 'Zerado', 'Platinado')),
  added_at timestamptz not null default now(),
  constraint wishlist_games_user_game_unique unique (user_id, game_id)
);

alter table public.wishlist_games
  drop constraint if exists wishlist_games_status_check;

alter table public.wishlist_games
  add constraint wishlist_games_status_check
  check (status in ('Quero jogar', 'Jogando', 'Zerado', 'Platinado'));

alter table public.wishlist_games enable row level security;

drop policy if exists "Users can view own wishlist games" on public.wishlist_games;
create policy "Users can view own wishlist games"
  on public.wishlist_games
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own wishlist games" on public.wishlist_games;
create policy "Users can insert own wishlist games"
  on public.wishlist_games
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own wishlist games" on public.wishlist_games;
create policy "Users can update own wishlist games"
  on public.wishlist_games
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own wishlist games" on public.wishlist_games;
create policy "Users can delete own wishlist games"
  on public.wishlist_games
  for delete
  using (auth.uid() = user_id);
