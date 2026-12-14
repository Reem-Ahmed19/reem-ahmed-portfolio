-- ─────────────────────────────────────────────────────────────
--  Reem Ahmed portfolio — Supabase schema
--  Run this once in Supabase → SQL Editor, then run seed.sql.
-- ─────────────────────────────────────────────────────────────

create table if not exists profile (
  id int primary key default 1 check (id = 1),
  name text not null,
  role text,
  tagline text,
  bio text,
  location text,
  email text,
  availability text,
  portrait_url text,
  resume_url text,
  socials jsonb default '[]'
);

create table if not exists pages (
  key text primary key,
  eyebrow text,
  title text not null,
  intro text
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  accent text default '#FF98A2',
  sort int default 0
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category_slug text references categories(slug) on update cascade on delete set null,
  year int,
  role text,
  tools text[] default '{}',
  featured boolean default false,
  sort int default 0,
  summary text,
  challenge text,
  solution text,
  outcome text,
  cover_url text,
  gallery text[] default '{}',
  video_url text,
  link text
);
create index if not exists projects_category_idx on projects (category_slug);

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  items text[] default '{}',
  sort int default 0
);

create table if not exists skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  group_name text,
  level text, -- optional, e.g. 'Very good', 'Native'
  sort int default 0
);

create table if not exists experience (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text,
  start_date text,
  end_date text,
  description text,
  sort int default 0
);

create table if not exists education (
  id uuid primary key default gen_random_uuid(),
  kind text check (kind in ('education', 'certificate', 'award')),
  title text not null,
  place text,
  year text,
  description text,
  image_url text,
  sort int default 0
);

create table if not exists process_steps (
  id uuid primary key default gen_random_uuid(),
  step int not null,
  title text not null,
  description text
);

-- Contact form messages
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text check (char_length(subject) <= 120),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz default now()
);

-- ── Row Level Security ──────────────────────────────────────
-- Content tables: anyone can READ, nobody can write from the website.
do $$
declare t text;
begin
  foreach t in array array['profile','pages','categories','projects','services','skills','experience','education','process_steps']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
  end loop;
end $$;

-- Messages: visitors can only INSERT (they can never read other messages).
alter table contact_messages enable row level security;
drop policy if exists "anyone can send" on contact_messages;
create policy "anyone can send" on contact_messages for insert to anon, authenticated with check (true);
