-- profiles and entries
create table public.founder_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null unique default auth.uid() references auth."user"(id) on delete cascade,
  name text,
  role text,
  background text,
  experience_years integer,
  is_repeat_founder boolean,
  sector text,
  company_stage text,
  team_size integer,
  team_roles_covered text[],
  business_model text,
  regions text[],
  goals text[],
  main_challenge text,
  success_definition text,
  default_strictness text check (default_strictness in ('mentor', 'balanced', 'shark')),
  detail_level text check (detail_level in ('quick', 'deep')),
  jargon_level text check (jargon_level in ('plain', 'industry')),
  archetype text,
  strengths text[],
  blind_spots jsonb,
  recurring_risks text[],
  recommended_seats text[],
  summary text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.founder_cards (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null unique default auth.uid() references auth."user"(id) on delete cascade,
  founder_number integer,
  archetype text,
  theme text,
  avatar_key text,
  seed text,
  stats jsonb,
  rarity text check (rarity in ('common', 'rare', 'epic', 'legendary')),
  signature_move text,
  kryptonite text,
  favourite_seat text,
  toughest_seat text,
  badges text[],
  is_public boolean not null default false,
  visible_fields text[],
  image_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  title text not null,
  category text,
  stage text,
  context_form jsonb,
  status text check (status in ('draft', 'gapCheck', 'ready', 'meeting', 'reported', 'archived')),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.proposal_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  entry_id uuid not null references public.entries(id) on delete cascade,
  version_number integer not null,
  source_type text check (source_type in ('upload', 'text')),
  s3_key text,
  file_name text,
  rich_text text,
  extracted_text text,
  word_count integer,
  sections jsonb,
  summary text,
  gaps jsonb,
  diff_from_previous jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index proposal_versions_entry_idx on public.proposal_versions (entry_id);

create table public.board_configs (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  entry_id uuid not null unique references public.entries(id) on delete cascade,
  seats text[],
  strictness text check (strictness in ('mentor', 'balanced', 'shark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.commitments (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  entry_id uuid not null references public.entries(id) on delete cascade,
  recommendation_id text,
  text text not null,
  status text not null default 'open' check (status in ('open', 'kept', 'dropped')),
  checked_in_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index commitments_entry_idx on public.commitments (entry_id);

create table public.learned_rules (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  seat_id text not null,
  category text,
  rule_text text not null,
  source_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_changes (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  field text not null,
  old_value text,
  new_value text,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

select private.secure_owned(t) from unnest(array[
  'founder_profiles', 'founder_cards', 'entries', 'proposal_versions',
  'board_configs', 'commitments', 'learned_rules', 'profile_changes'
]) as t;
