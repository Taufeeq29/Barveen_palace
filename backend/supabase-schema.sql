-- Run this in your Supabase project: SQL Editor -> New query -> Run

create table if not exists public.orders (
  id text primary key,
  email text not null,
  items jsonb not null,
  total numeric not null,
  shipping jsonb not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.orders enable row level security;
