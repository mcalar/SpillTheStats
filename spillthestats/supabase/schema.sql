create table if not exists public.analyses (
  puuid         text primary key,
  riot_id_key   text not null unique,
  game_name     text not null,
  tag_line      text not null,
  region        text not null default 'LAN',
  result        jsonb not null,
  matches       jsonb not null default '[]',
  analyzed_at   timestamptz not null default now()
);

alter table public.analyses enable row level security;
