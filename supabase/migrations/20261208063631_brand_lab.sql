-- Brand Lab data is accessed only by authenticated SALRAZA server routes.
-- Apply to a preview database first. Do not apply to production until release approval.
create table if not exists public.brand_lab_invitations (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  client_name text not null default '',
  brand_name text not null default '',
  welcome text not null default '',
  photo_url text,
  custom_questions jsonb not null default '[]'::jsonb,
  visual_options jsonb not null default '[]'::jsonb,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_lab_submissions (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references public.brand_lab_invitations(id) on delete set null,
  access_hash text not null unique,
  name text not null,
  brand text not null,
  industry text not null,
  email text not null,
  answers jsonb not null,
  custom_answers jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','reviewing','consultation','closed')),
  consultation_notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.brand_lab_uploads (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.brand_lab_submissions(id) on delete cascade,
  storage_path text not null unique,
  original_name text not null,
  mime_type text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_lab_vision_boards (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.brand_lab_submissions(id) on delete cascade,
  direction text not null default '',
  logo_concepts text not null default '',
  website_direction text not null default '',
  photography_ideas text not null default '',
  cinematography_ideas text not null default '',
  social_strategy text not null default '',
  recommended_services text not null default '',
  next_steps text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_lab_asset_library (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  image_url text not null,
  source_note text not null default '',
  industry text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_lab_rate_events (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists brand_lab_rate_events_lookup on public.brand_lab_rate_events (ip_hash, created_at desc);
create index if not exists brand_lab_submissions_created on public.brand_lab_submissions (created_at desc);

alter table public.brand_lab_invitations enable row level security;
alter table public.brand_lab_submissions enable row level security;
alter table public.brand_lab_uploads enable row level security;
alter table public.brand_lab_vision_boards enable row level security;
alter table public.brand_lab_asset_library enable row level security;
alter table public.brand_lab_rate_events enable row level security;

revoke all on public.brand_lab_invitations, public.brand_lab_submissions,
  public.brand_lab_uploads, public.brand_lab_vision_boards,
  public.brand_lab_asset_library, public.brand_lab_rate_events from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('brand-lab-private', 'brand-lab-private', false, 8000000,
  array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Defense in depth if the existing project has broad storage policies.
create policy brand_lab_private_objects on storage.objects as restrictive
  for all to anon, authenticated
  using (bucket_id <> 'brand-lab-private')
  with check (bucket_id <> 'brand-lab-private');

insert into public.brand_lab_asset_library (category,title,image_url,source_note,sort_order) values
  ('aesthetic','Cinematic','/portfolio/stadium-lights.jpg','SALRAZA portfolio',1),
  ('aesthetic','Human','/portfolio/crew-team-photo.jpg','SALRAZA portfolio',2),
  ('aesthetic','Energetic','/portfolio/volleyball-game.jpg','SALRAZA portfolio',3),
  ('aesthetic','Community','/portfolio/marksmen-handshake.jpg','SALRAZA portfolio',4),
  ('aesthetic','Celebratory','/portfolio/festival-fireworks.jpg','SALRAZA portfolio',5),
  ('aesthetic','Editorial','/portfolio/lady-marksmen-jerseys.jpg','SALRAZA portfolio',6),
  ('aesthetic','Atmospheric','/portfolio/soccer-huddle.jpg','SALRAZA portfolio',7),
  ('aesthetic','Warm','/portfolio/catering-event.jpg','SALRAZA portfolio',8),
  ('aesthetic','Driven','/portfolio/marksmen-boys-jerseys.jpg','SALRAZA portfolio',9);
