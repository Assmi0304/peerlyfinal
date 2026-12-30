# Step 6d: accounts kept in Supabase

## What changed
- With `PEERLY_STORAGE=supabase` the backend keeps students, login codes (hashes only) and logged-out tokens in your Supabase database. Restarting or redeploying no longer logs everyone out.
- Default stays `memory`, so local work and tests need nothing.
- New file `backend/app/auth/supabase_store.py` (small REST client, `SupabaseStudentRepository`, `SupabaseOtpStore`, `SupabaseRevocations`).
- New migration `supabase/migrations/0003_backend_storage.sql`.

## One design change to know about (please read)
Migration 0002 tied `students.id` to Supabase's own login table. Peerly now has its own login (email code, its own tokens), so the backend creates student rows itself. 0003 removes that link. RLS stays ON, and the backend uses the **service role key**, which skips RLS. So protection now is: the public key reads nothing, and the service key lives only on the server. If you prefer Supabase Auth to own logins instead, say so and we redo this part.

## Your steps
1. Supabase > SQL editor: paste the **contents** of `0003_backend_storage.sql`, run it, then do the same for `0004_teams.sql` (needed for team rooms). Then run its two self-check queries at the bottom (all `rls` true; no rows for `students_fk`).
2. Supabase > Project settings > API: copy the **Project URL** and the **service_role** key. The service key is a password: paste it only into Render, never into chat or git.
3. Render > peerly-api > Environment: set `PEERLY_STORAGE` = `supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Save (redeploys).
4. Open `/health`: it should say `"storage":"supabase"`. Log in on the site, then in Supabase > Table editor > `students` you should see one row (roll hash, branch, year; no email). Use **Delete my data** and the row disappears.
5. Redeploy the service once more and check you are still logged in on the same token (log in again if 15 minutes passed).

## Checks done here
115 backend tests pass (10 new). They run the whole login flow against a **fake** Supabase: save and delete student, one account per student, codes stored as hashes only, expiry, lock after 5 wrong tries, logout remembered after a restart, delete-my-data, no key or database text leaking, refusing to start without keys.

## Not checked
My workspace cannot reach Supabase, so the real database is untested. Step 4 above is that test. If anything errors, send me the Render log line (no keys).
