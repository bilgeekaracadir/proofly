-- 001_init.sql
create table if not exists public.supplements (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  claims text[] not null default '{}',
  evidence_tags text[] not null default '{}',
  risk_tags text[] not null default '{}',
  contraindications text[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  age_band text not null,
  pregnant_or_breastfeeding boolean not null default false,
  chronic_conditions text[] not null default '{}',
  meds text[] not null default '{}',
  allergy_history boolean not null default false,
  caffeine_sensitive boolean not null default false,
  hypertension boolean not null default false,
  red_flags boolean not null default false,
  tried_before boolean not null default false,
  adverse_effects boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  supplement_id uuid not null references public.supplements(id) on delete cascade,
  goal text not null,
  evidence_score int not null,
  risk_score int not null,
  fit_score int not null,
  verdict text not null, -- 'AL' | 'BEKLE' | 'GEREK_YOK'
  cautions text[] not null default '{}',
  rationale text not null,
  alternatives text[] not null default '{}',
  rule_trace jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  event_type text not null, -- 'EVALUATE'
  request jsonb not null default '{}'::jsonb,
  response jsonb not null default '{}'::jsonb,
  rule_trace jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
-- Indexes
create index if not exists idx_supplements_name on public.supplements using gin (to_tsvector('simple', name));
create index if not exists idx_eval_user on public.evaluations(user_id, created_at desc);
create index if not exists idx_audit_event on public.audit_logs(event_type, created_at desc);
