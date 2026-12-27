-- Peerly Step 6d: let the backend store accounts itself. REVIEW BEFORE APPLYING.
-- Run in the Supabase SQL editor after 0001 and 0002.
--
-- Why: 0002 tied students.id to Supabase's own login table (auth.users). Peerly now logs students in
-- with its own one-time-code flow and its own tokens, so student rows are created by the backend
-- (service role) with their own ids. RLS stays ON for all tables, so the public (anon) key still
-- reads nothing; only the backend's service role key can read or write.
-- ASSUMES students is empty or holds only fictional rows.

alter table students drop constraint if exists students_id_is_auth_user;
alter table students alter column id set default gen_random_uuid();

-- Logged-out token ids (so logout survives a server restart). Hashes/ids only, no personal data.
create table if not exists revoked_tokens (
  jti text primary key,
  expires_at timestamptz not null
);
alter table revoked_tokens enable row level security;
revoke all on revoked_tokens from anon, authenticated;     -- no policies: backend only

-- otp_codes (0002) already exists; the backend now keys it by a salted hash of the email.
create index if not exists revoked_tokens_expires_idx on revoked_tokens (expires_at);

-- Self-check (every rls value should be true; students_fk should be 0 rows):
--   select relname, relrowsecurity from pg_class
--    where relname in ('students','project_ideas','otp_codes','revoked_tokens');
--   select conname as students_fk from pg_constraint where conname = 'students_id_is_auth_user';
