-- =====================================================================
-- Instituição Ana Prado — banco de dados da API
-- Aplicado automaticamente pela API ao iniciar (DATA_DRIVER=postgres).
-- Funciona em qualquer Postgres: local (docker compose), Supabase, Neon...
-- =====================================================================

create table if not exists testimonials (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(btrim(name)) between 1 and 80),
  relation    text check (relation is null or char_length(relation) <= 120),
  message     text not null check (char_length(btrim(message)) between 20 and 2000),
  language    text not null check (language in ('pt', 'es', 'en')),
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz
);

create index if not exists testimonials_status_created_idx on testimonials (status, created_at desc);

create table if not exists admins (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique check (email = lower(email)),
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- Só a API (conexão direta ao banco) acessa estas tabelas.
-- No Supabase, ativar o RLS sem políticas bloqueia a API REST pública automática.
alter table testimonials enable row level security;
alter table admins enable row level security;
