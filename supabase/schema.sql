create table if not exists public.angkor_records (
  record_type text not null,
  record_id text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (record_type, record_id)
);

alter table public.angkor_records enable row level security;

revoke all on table public.angkor_records from anon, authenticated;
grant all on table public.angkor_records to service_role;
