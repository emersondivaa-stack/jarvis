-- Run this in the Supabase SQL Editor (Project -> SQL Editor -> New query)

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text not null,
  content text default '',
  created_at timestamptz default now()
);

-- Row Level Security: locked down by default. The app talks to Supabase
-- using the service role key from a server-only API route, which bypasses
-- RLS, so this table stays private from the public anon key.
alter table items enable row level security;
