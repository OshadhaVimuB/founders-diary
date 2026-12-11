-- meetings and reports
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  version_id uuid not null references public.proposal_versions(id) on delete cascade,
  entry_id uuid references public.entries(id) on delete cascade,
  mode text check (mode in ('observer', 'participant', 'chair')),
  -- Founder controls: running, paused, voting (vote now), done
  state text check (state in ('running', 'paused', 'voting', 'done')),
  stage text check (stage in ('queued', 'reviewing', 'questioning', 'debating', 'voting', 'chairing', 'done', 'failed')),
  current_speaker text,
  agenda jsonb,
  brief jsonb,
  next_topic text,
  error text,
  founder_interjections integer not null default 0,
  tokens_in integer,
  tokens_out integer,
  model_calls integer,
  -- Step engine: saved run, a lease so one runner works at a time, and pacing
  run_state jsonb,
  lease_until timestamptz,
  last_step_at timestamptz,
  wait_until timestamptz,
  reveal_end timestamptz,
  step_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index meetings_version_idx on public.meetings (version_id);
create index meetings_entry_idx on public.meetings (entry_id);
-- The scheduler finds meetings nobody is driving
create index meetings_active_idx on public.meetings (last_step_at) where stage not in ('done', 'failed');

create table public.debate_messages (
  id uuid primary key default gen_random_uuid(),
  -- Stable order for messages written in the same instant
  seq bigint generated always as identity,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  version_id uuid,
  author_type text check (author_type in ('seat', 'founder', 'moderator')),
  kind text,
  topic text,
  seat_id text,
  mentions text[],
  reaction text,
  reply_to_id uuid,
  content text not null,
  score_changes jsonb,
  turn integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index debate_messages_meeting_idx on public.debate_messages (meeting_id, seq);

create table public.seat_reviews (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  version_id uuid not null references public.proposal_versions(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete cascade,
  seat_id text not null,
  summary text,
  scores jsonb,
  initial_scores jsonb,
  swot jsonb,
  risks jsonb,
  issues jsonb,
  questions jsonb,
  recommendations jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index seat_reviews_version_idx on public.seat_reviews (version_id);
create index seat_reviews_meeting_idx on public.seat_reviews (meeting_id);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  version_id uuid not null references public.proposal_versions(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete cascade,
  seat_id text not null,
  decision text check (decision in ('go', 'revise', 'kill')),
  reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index votes_version_idx on public.votes (version_id);
create index votes_meeting_idx on public.votes (meeting_id);

create table public.board_reports (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  version_id uuid not null references public.proposal_versions(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete cascade,
  verdict text check (verdict in ('go', 'revise', 'kill')),
  chair_summary text,
  dimension_scores jsonb,
  seat_scores jsonb,
  overall_score integer,
  recommendations jsonb,
  riskiest_assumption text,
  experiment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index board_reports_version_idx on public.board_reports (version_id);
create index board_reports_meeting_idx on public.board_reports (meeting_id);

create table public.findings (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  report_id uuid not null references public.board_reports(id) on delete cascade,
  type text check (type in ('strength', 'weakness', 'opportunity', 'threat')),
  text text not null,
  evidence jsonb,
  confidence text check (confidence in ('high', 'medium', 'low')),
  seat_id text,
  rating text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index findings_report_idx on public.findings (report_id);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  finding_id uuid not null references public.findings(id) on delete cascade,
  seat_id text,
  founder_argument text not null,
  seat_response text,
  outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index challenges_finding_idx on public.challenges (finding_id);

select private.secure_owned(t) from unnest(array[
  'meetings', 'debate_messages', 'seat_reviews', 'votes',
  'board_reports', 'findings', 'challenges'
]) as t;
