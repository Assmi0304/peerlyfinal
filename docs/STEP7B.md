# Step 7b: choose a team, Team Room, task board, your own team roles

## What you can do now
1. In **Team Builder**, pick one of the 3 options and click **Choose option N**.
2. A **Team room** opens (also under **My teams** in the menu). You are in the team (as "Team owner" if matching did not pick you).
3. The room shows:
   - **Members and working style:** each person's planning, pace, communication and initiative bars, top skills, free slots; plus "how alike is the team" per trait (similar / mixed / very different).
   - **Team roles:** add your own roles (Presenter, Tester ...) and give them to a teammate.
   - **Team health** and **chemistry check** (same as the options page).
   - **Task board:** To do / Doing / Done. Add tasks, assign them, move them with the arrows, delete them. The finish time is saved (used by the progress chart in 7d).
   - **Leave this team** (asks twice).

## How it works (for the viva)
- **Handle.** Every student has a pseudonymous handle (`sim0047`). The matching cohort is now exactly the 100 fictional login accounts, so a matched student and a student who logs in are the same person.
- **Signed offer.** `/match` returns a signed `option_token` for each option. `POST /teams` accepts only that token. Otherwise anyone could put any student in a team by sending a made-up list.
- **Only members can look.** Not a member, or no such team: the same "not found" answer.
- **Storage.** In memory by default. With `PEERLY_STORAGE=supabase` the same data lives in four tables (migration `0004_teams.sql`). A shared test runs the same checks on both versions.
- **Delete my data** also removes your membership and clears your assignments.

## To try it as two people
Log in as `sim0001` in one browser and make a team. The team members are listed in the room (for example `sim0052`). Open a private window, log in as that sim email (`sim0052@students.peerly-sim.example`), open **My teams**, and you see the same room. Task changes show after a refresh (there is no live update yet).

## If you use Supabase storage
Run `supabase/migrations/0004_teams.sql` in the SQL editor (paste the contents), then its self-check query.

## Checks
- Backend: 134 tests pass (14 new), including 5 hard attacks on the offer token, stranger access, limits, leaving, and delete-my-data.
- Frontend: 27 tests pass (5 new). Lint and build clean.
- Real server run: match, create team, add and finish a task, the other member sees the team, an outsider gets 404.

## Not here yet
Chat and the scikit-learn tone analysis are 7c; the progress chart and GitHub are 7d.
