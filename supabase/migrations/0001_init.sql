-- Peerly initial schema (Step 1). Review before applying.
-- Embedding size 384 assumes a MiniLM-class sentence-transformer; change it
-- here if a different embedding model is chosen.

create extension if not exists vector;

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  roll_hash text not null unique,          -- salted hash, never the roll number
  branch text,
  year smallint,
  skills jsonb not null default '[]',
  availability jsonb not null default '{}',
  working_style jsonb not null default '{}',
  embedding vector(384),
  consented_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists project_ideas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references students(id) on delete cascade,
  title text not null,
  description text not null,
  roles jsonb not null default '[]',
  embedding vector(384),
  created_at timestamptz not null default now()
);

-- Row-level security: on by default, policies added in the security step.
alter table students enable row level security;
alter table project_ideas enable row level security;

-- Cosine-distance index (pgvector '<=>' returns distance = 1 - similarity).
create index if not exists students_embedding_idx
  on students using hnsw (embedding vector_cosine_ops);
