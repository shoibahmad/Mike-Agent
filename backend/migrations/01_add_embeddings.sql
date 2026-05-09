-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Create the candidates table if it doesn't exist
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  skills text,
  experience_band text,
  location text,
  embedding vector(768)
);

-- In case the table existed before but didn't have the embedding column
alter table public.candidates
add column if not exists embedding vector(768);

-- Create a function to similarity search candidates
create or replace function match_candidates (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  name text,
  role text,
  skills text,
  experience_band text,
  location text,
  similarity float
)
language sql stable
as $$
  select
    candidates.id,
    candidates.name,
    candidates.role,
    candidates.skills,
    candidates.experience_band,
    candidates.location,
    1 - (candidates.embedding <=> query_embedding) as similarity
  from candidates
  where 1 - (candidates.embedding <=> query_embedding) > match_threshold
  order by candidates.embedding <=> query_embedding
  limit match_count;
$$;
