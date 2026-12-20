-- ─────────────────────────────────────────────────────────────────────────
-- Schema: projects, pricing features, inquiries, testimonials, admins
-- Allowed values use CHECK constraints (easier to change later than enums).
-- ─────────────────────────────────────────────────────────────────────────

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ── Portfolio projects ──────────────────────────────────────────────────
create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique
                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title         text not null check (char_length(title) between 1 and 120),
  category      text not null
                  check (category in ('business', 'portfolio', 'web-app', 'store', 'landing-page')),
  client_type   text check (char_length(client_type) <= 120),
  summary       text not null check (char_length(summary) between 1 and 240),
  problem       text,
  solution      text,
  results       text,
  features      text[] not null default '{}',
  stack         text[] not null default '{}',
  live_url      text check (live_url is null or live_url ~ '^https?://'),
  cover_image   text,
  gallery       text[] not null default '{}',
  is_sample     boolean not null default false,
  is_published  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.projects is 'Portfolio case studies. Sample projects are flagged with is_sample and labelled on the site.';

create index projects_published_order_idx on public.projects (is_published, sort_order, created_at desc);
create index projects_published_created_idx on public.projects (is_published, created_at desc);
create index projects_category_idx on public.projects (category);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ── Pricing features (price ranges shown on /pricing and in the form) ───
create table public.pricing_features (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 1 and 80),
  description     text check (char_length(description) <= 240),
  price_min       integer not null check (price_min >= 0),
  price_max       integer not null,
  sort_order      integer not null default 0,
  is_published    boolean not null default true,
  -- true = placeholder number that still needs a real price (drives the TODO flag in /admin)
  is_placeholder  boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint pricing_features_range_check check (price_max >= price_min)
);

create index pricing_features_published_order_idx on public.pricing_features (is_published, sort_order);

create trigger pricing_features_set_updated_at
  before update on public.pricing_features
  for each row execute function public.set_updated_at();

-- ── Website requests from /start ────────────────────────────────────────
create table public.inquiries (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 100),
  email            text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  site_type        text not null check (char_length(site_type) <= 40),
  features         text[] not null default '{}',
  budget_range     text not null check (char_length(budget_range) <= 40),
  timeline         text not null check (char_length(timeline) <= 40),
  reference_links  text[] not null default '{}' check (cardinality(reference_links) <= 3),
  details          text not null check (char_length(details) between 20 and 2000),
  estimated_min    integer check (estimated_min >= 0),
  estimated_max    integer check (estimated_max >= 0),
  status           text not null default 'new'
                     check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),
  -- SHA-256 of (salt + IP). Raw IPs are never stored.
  ip_hash          text not null,
  created_at       timestamptz not null default now()
);

create index inquiries_status_created_idx on public.inquiries (status, created_at desc);
create index inquiries_created_idx on public.inquiries (created_at desc);
create index inquiries_ip_hash_created_idx on public.inquiries (ip_hash, created_at desc);

-- ── Testimonials (never shown until an admin publishes a real one) ──────
create table public.testimonials (
  id             uuid primary key default gen_random_uuid(),
  quote          text not null check (char_length(quote) between 1 and 600),
  name           text not null check (char_length(name) between 1 and 100),
  project_label  text check (char_length(project_label) <= 120),
  rating         smallint not null default 5 check (rating between 1 and 5),
  is_published   boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now()
);

create index testimonials_published_idx on public.testimonials (is_published, sort_order, created_at desc);

-- ── Admins: only these auth users can use /admin ────────────────────────
create table public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now()
);
