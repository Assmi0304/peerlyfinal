-- Peerly Step 7b: teams, team roles and the task board. REVIEW BEFORE APPLYING.
-- Run in the Supabase SQL editor after 0001, 0002 and 0003.
--
-- "handle" = the pseudonymous cohort id of a student (simulation: sim0001 ... sim0100). It is NOT an
-- email, name or roll number. Rows are written only by the backend (service role). RLS is ON with NO
-- policies, so the public (anon) key and logged-in browser keys can read nothing directly. Who may
-- see a team is enforced in the backend: only members (see backend/app/teams/api.py).

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  owner_handle text not null,
  idea text not null check (char_length(idea) <= 500),
  created_at timestamptz not null default now()
);

create table if not exists team_members (
  team_id uuid not null references teams(id) on delete cascade,
  student_handle text not null,
  role text not null,
  joined_at timestamptz not null default now(),
  primary key (team_id, student_handle)
);
create index if not exists team_members_handle_idx on team_members (student_handle);

create table if not exists team_roles (            -- roles members add by hand, e.g. "Presenter"
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  assignee_handle text,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  assignee_handle text,
  created_by_handle text,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists tasks_team_idx on tasks (team_id);

alter table teams enable row level security;
alter table team_members enable row level security;
alter table team_roles enable row level security;
alter table tasks enable row level security;
revoke all on teams, team_members, team_roles, tasks from anon, authenticated;

-- Self-check (every rls value should be true):
--   select relname, relrowsecurity from pg_class
--    where relname in ('teams','team_members','team_roles','tasks');
