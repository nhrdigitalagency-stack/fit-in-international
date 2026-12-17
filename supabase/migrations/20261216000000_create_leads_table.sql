-- Versioned SQL migration for FIT IN International CRM Leads ingestion
-- Compatible with PostgreSQL / Supabase

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 8 and 30),
  email text not null check (char_length(email) between 5 and 160),
  service_type text not null default 'contact' check (
    service_type in (
      'visite',
      'fitness',
      'wellness',
      'clinique',
      'salle-de-reunion',
      'abonnement',
      'evenement',
      'contact'
    )
  ),
  selected_service text not null check (char_length(selected_service) <= 120),
  selected_plan text,
  selected_event text,
  desired_date text,
  company text,
  participants text,
  duration text,
  subject text,
  message text check (message is null or char_length(message) <= 1500),
  total_amount_fcfa integer check (total_amount_fcfa is null or total_amount_fcfa >= 0),
  acquisition_source text not null default 'Direct',
  first_source text,
  last_source text,
  landing_page text,
  source_page text not null default '/',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  consent boolean not null check (consent = true),
  consent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'converted', 'archived')),
  language text not null default 'fr' check (language in ('fr', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

alter table public.leads enable row level security;

-- Revoke public read/update/delete access for anonymous and authenticated visitors.
-- Leads are inserted exclusively by the server-side Cloudflare Pages Function using service_role.
revoke all on table public.leads from anon, authenticated;

-- No SELECT policy for anon: visitors cannot query other prospects.
create policy "service_role_full_access"
  on public.leads
  for all
  to service_role
  using (true)
  with check (true);
