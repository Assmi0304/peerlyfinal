-- Peerly Step 5: row-level security, public view, one-time-code table. REVIEW BEFORE APPLYING.
-- Run in the Supabase SQL editor after 0001_init.sql.
-- Idea: a logged-in student (auth.uid()) can touch only their own rows. The backend's service
-- role (which bypasses RLS) is the only thing that writes one-time codes.

-- 1. ASSUMES the students table is still empty (no synthetic rows), because it adds a foreign key.
--    A student's row id IS their login id, so policies are simply "id = auth.uid()".
--    (The backend inserts the row with id = the Supabase user id.)
alter table students alter column id drop default;
alter table students drop constraint if exists students_id_is_auth_user;   -- makes this file safe to run again
alter table students
  add constraint students_id_is_auth_user
  foreign key (id) references auth.users (id) on delete cascade;   -- delete user => delete student

-- 2. Own-row policies on students. No policy for anon => anonymous users can read nothing.
drop policy if exists students_select_own on students;
drop policy if exists students_insert_own on students;
drop policy if exists students_update_own on students;
drop policy if exists students_delete_own on students;

create policy students_select_own on students for select to authenticated
  using (id = auth.uid());
create policy students_insert_own on students for insert to authenticated
  with check (id = auth.uid() and consented_at is not null);     -- no consent, no account
create policy students_update_own on students for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy students_delete_own on students for delete to authenticated
  using (id = auth.uid());                                         -- delete-my-data

revoke all on students from anon;
-- roll_hash is never readable by other students: only the owner row is visible, and the
-- public view below leaves the column out.

-- 3. What OTHER students may see (for matching): no roll hash, no consent time.
--    The view runs with its owner's rights on purpose, so it can list everyone, but it only
--    exposes these safe columns.
create or replace view student_public as
  select id, branch, year, skills, availability, working_style
  from students;
revoke all on student_public from anon;
grant select on student_public to authenticated;

-- 4. Project ideas: owner has full control; everyone logged in can read ideas marked public.
alter table project_ideas add column if not exists is_public boolean not null default false;

drop policy if exists ideas_owner_all on project_ideas;
drop policy if exists ideas_read_public on project_ideas;

create policy ideas_owner_all on project_ideas for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy ideas_read_public on project_ideas for select to authenticated
  using (is_public);

revoke all on project_ideas from anon;

-- 5. One-time codes (for the production backend). Stored as hashes only. RLS is ON and there
--    are NO policies, so students and anonymous users can never read it; only the backend's
--    service role can.
create table if not exists otp_codes (
  email_hash text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  tries smallint not null default 0
);
alter table otp_codes enable row level security;
revoke all on otp_codes from anon, authenticated;

-- 6. Quick self-check (run by hand; every row should say true):
--   select relname, relrowsecurity from pg_class
--    where relname in ('students','project_ideas','otp_codes');
