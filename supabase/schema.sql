-- Grace Generation Revival Centre (GGRC) — 2027 Daily Devotional Schema
-- Run this in Supabase SQL Editor (Free Tier)

create table if not exists public.devotionals (
  id text primary key,
  day_number integer not null,
  date date not null unique,
  slug text not null unique,
  series_title text default 'THE CHOSEN GENERATION',
  monthly_theme text,
  title text not null,
  cover_image text,
  lead_scripture_ref text not null,
  lead_scripture_text text not null,
  additional_refs text[] not null default '{}',
  key_note text,
  highlights jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  applied_questions jsonb not null default '[]'::jsonb,
  reflection_questions jsonb not null default '[]'::jsonb,
  meditation text,
  prayer_focus text not null,
  daily_declaration text,
  topics text[] not null default '{}',
  scripture_tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  publish_at timestamptz not null,
  slide_images text[] default '{}',
  author text default 'Pastor, GGRC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_devotionals_status_date on public.devotionals (status, date);
create index if not exists idx_devotionals_topics on public.devotionals using gin (topics);

-- Row Level Security
alter table public.devotionals enable row level security;

-- Public can read published devotionals only
create policy "Public read published devotionals"
  on public.devotionals
  for select
  using (status = 'published');

-- Authenticated editors (Pastor / Admin) can read & write all devotionals
create policy "Authenticated editors full access"
  on public.devotionals
  for all
  to authenticated
  using (true)
  with check (true);

-- Prayer Requests & Testimonies
create table if not exists public.prayer_requests (
  id text primary key,
  type text not null check (type in ('prayer', 'testimony')),
  name text default 'Anonymous',
  message text not null,
  status text not null default 'new' check (status in ('new', 'prayed', 'published')),
  created_at timestamptz not null default now()
);

alter table public.prayer_requests enable row level security;
create policy "Anyone can submit prayer or testimony"
  on public.prayer_requests for insert with check (true);
create policy "Public read published testimonies"
  on public.prayer_requests for select using (type = 'testimony' and status = 'published');
create policy "Authenticated editors read prayer requests"
  on public.prayer_requests for select to authenticated using (true);
create policy "Authenticated editors update prayer requests"
  on public.prayer_requests for update to authenticated using (true);

-- Lightweight Analytics Events (no PII / no cookies)
create table if not exists public.analytics_events (
  id bigserial primary key,
  event text not null,
  slug text,
  src text default 'direct',
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created on public.analytics_events (created_at desc);
alter table public.analytics_events enable row level security;
create policy "Anyone can log analytics event"
  on public.analytics_events for insert with check (true);
create policy "Authenticated editors read analytics"
  on public.analytics_events for select to authenticated using (true);

-- Push Notifications & Shareable Flyers
create table if not exists public.announcements (
  id text primary key,
  kind text not null check (kind in ('notification', 'flyer')),
  title text not null,
  message text default '',
  image_url text,
  link_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;
create policy "Public read active announcements"
  on public.announcements for select using (active = true);
create policy "Authenticated editors manage announcements"
  on public.announcements for all to authenticated using (true) with check (true);

-- Sermons
create table if not exists public.sermons (
  id text primary key,
  slug text not null unique,
  date date not null,
  title text not null,
  preacher text default 'Pastor Oyekunle Julius Oyewale',
  scripture text default '',
  summary text default '',
  notes text default '',
  cover_image text,
  youtube_url text,
  mixlr_url text,
  created_at timestamptz not null default now()
);
alter table public.sermons enable row level security;
create policy "Public read sermons" on public.sermons for select using (true);
create policy "Authenticated editors manage sermons" on public.sermons for all to authenticated using (true) with check (true);

-- Bookstore PDFs
create table if not exists public.books (
  id text primary key,
  title text not null,
  author text default 'Pastor Oyekunle Julius Oyewale',
  description text default '',
  cover_image text,
  pdf_url text not null,
  created_at timestamptz not null default now()
);
alter table public.books enable row level security;
create policy "Public read books" on public.books for select using (true);
create policy "Authenticated editors manage books" on public.books for all to authenticated using (true) with check (true);

-- Volunteer Roles & Contribution Projects
create table if not exists public.volunteer_opportunities (
  id text primary key,
  kind text not null check (kind in ('activity', 'project')),
  title text not null,
  department text default '',
  description text default '',
  schedule_or_goal text default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.volunteer_opportunities enable row level security;
create policy "Public read active volunteer" on public.volunteer_opportunities for select using (active = true);
create policy "Authenticated manage volunteer" on public.volunteer_opportunities for all to authenticated using (true) with check (true);

create table if not exists public.volunteer_signups (
  id text primary key,
  opportunity_id text not null,
  opportunity_title text not null,
  name text not null,
  phone text not null,
  note text default '',
  created_at timestamptz not null default now()
);
alter table public.volunteer_signups enable row level security;
create policy "Anyone can sign up to volunteer" on public.volunteer_signups for insert with check (true);
create policy "Authenticated read volunteer signups" on public.volunteer_signups for select to authenticated using (true);

-- Global Admin Site Controls & Overrides
create table if not exists public.site_settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "Public read site settings" on public.site_settings for select using (true);
create policy "Authenticated manage site settings" on public.site_settings for all to authenticated using (true) with check (true);

-- Admin Audit Log
create table if not exists public.audit_logs (
  id text primary key,
  actor text not null,
  action text not null,
  target text default '',
  created_at timestamptz not null default now()
);
alter table public.audit_logs enable row level security;
create policy "Authenticated read audit logs" on public.audit_logs for select to authenticated using (true);
create policy "Authenticated insert audit logs" on public.audit_logs for insert to authenticated with check (true);

-- PWA Web Push Subscriptions (for automatic 6:00 AM daily devotional notifications)
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy "Anyone can subscribe for push" on public.push_subscriptions for insert with check (true);
create policy "Authenticated manage push subscriptions" on public.push_subscriptions for all to authenticated using (true) with check (true);
