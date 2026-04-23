-- Supabase SQL Editor ichida bir marta ishga tushiring.
-- Server SUPABASE_SERVICE_ROLE_KEY orqali ishlaydi, shuning uchun bu table va bucket
-- frontendga ochiq emas.

create table if not exists public.tender_app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.tender_app_state disable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tender-files',
  'tender-files',
  false,
  52428800,
  null
)
on conflict (id) do nothing;
