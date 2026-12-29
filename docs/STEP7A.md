# Step 7a: three team options, team health, chemistry check

## What you see now
- **Find my team** shows **3 option cards** side by side: fit %, a health word (Healthy / Watch / At risk), and which role has a different person than option 1.
- Click a card to see that team in full: members, **chemistry check**, **team health** with reasons, and the score breakdown.
- Chemistry check: one line per pair, e.g. "Frontend and Backend share 7 free slots a week; work styles 84% alike", marked strong / ok / weak.
- Team health = the stall-risk model from Step 4, in plain words (low = Healthy, medium = Watch, high = At risk).

## How the 3 options are found (for the viva)
CP-SAT solves the best team. Then a **no-good cut** is added: "the people just chosen may not all be chosen again" (at most n-1 of them). Solve again for option 2, cut, solve for option 3. So every option differs from the earlier ones by at least one **person**. Swapping roles between the same people does not count as different.
- Option 1 is solved exactly and equals the old single answer (tested).
- Options 2 and 3 get at most 2 seconds each. On a 5-role test the 2 second answer matched the exact one; 1 second did not, so 2 is the setting.
- Options are sorted by score after solving, so a time-limited solve cannot put a worse team first.
- Fewer than 3 options come back if there are not 3 valid teams (the page says so).
- Honest limit: "top 3 by score" can differ by only one person. If that feels too similar, the next step is a "diverse picks" rule (different by 2 or more people).

## API change
`POST /match` now also returns `options` (list of up to 3, each with members, score, breakdown, reasons, risk, `chemistry`, `differs_in`). The old top-level fields still equal option 1, so nothing else breaks.

## Speed (measured here, local, 10 students at a time)
`/match` median is now about 2.7 s (was 0.95 s) because it solves 3 times. On the free Render server expect slower. The Team Builder already shows "Finding your team…" while waiting. Cheap improvements later if needed: fewer candidates per role, or cache repeated ideas.

## Checks
- Backend: 120 tests pass (5 new): options valid, all different, best first; option 1 = old answer; `differs_in` correct; fewer options when there are too few teams; chemistry numbers equal the score functions.
- Frontend: 22 tests pass (5 new) and lint and build are clean.
- Real server run: 3 options, `differs_in` filled, chemistry text present, 0 errors in a 30-student load run.

## Not done here (next branches)
"Choose this team" and the Team Room are Step 7b.
