-- memory
create extension if not exists "vector" with schema extensions cascade;

create table public.memory_chunks (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  source_type text not null,
  -- The entry the memory came from
  source_id uuid references public.entries(id) on delete cascade,
  text text not null,
  embedding extensions.vector(256),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index memory_chunks_source_idx on public.memory_chunks (source_id);
create index memory_chunks_embedding_idx on public.memory_chunks
  using hnsw (embedding extensions.vector_cosine_ops);

select private.secure_owned('memory_chunks');

-- Memories for one owner: same-entry chunks first, then the closest others
create or replace function public.match_memories(
  p_owner text,
  p_entry uuid,
  p_query extensions.vector(256),
  p_k integer default 4,
  p_min_similarity double precision default 0.25
)
returns table (id uuid, text text, source_id uuid, similarity double precision)
language sql
stable
set search_path = ''
as $$
  (
    select m.id, m.text, m.source_id, 1.0::double precision
    from public.memory_chunks m
    where m.owner_id = p_owner and m.source_id = p_entry
  )
  union all
  (
    select m.id, m.text, m.source_id, 1 - (m.embedding operator(extensions.<=>) p_query)
    from public.memory_chunks m
    where m.owner_id = p_owner
      and m.source_id is distinct from p_entry
      and m.embedding is not null
      and 1 - (m.embedding operator(extensions.<=>) p_query) >= p_min_similarity
    order by m.embedding operator(extensions.<=>) p_query
    limit p_k
  )
$$;

grant execute on function public.match_memories(text, uuid, extensions.vector, integer, double precision) to authenticated;
