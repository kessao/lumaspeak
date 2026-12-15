-- Run this once in Supabase -> SQL Editor -> New Query -> Run
create table if not exists lumaspeak_kv (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- Enable access for the LumaSpeak server API
alter table lumaspeak_kv disable row level security;
