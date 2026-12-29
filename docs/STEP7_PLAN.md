# Step 7 plan: after the match (3 options, team health, chemistry, team room, progress) — FOR APPROVAL, no code yet

The paper, deck and demo move from Step 7 to **Step 8**. These features come from the master spec
(sections 16 and 19: "Peerly should continue providing value after the teammate is found").

## What you asked for (your answers)
- **3 options:** top 3 teams by score.
- **Team health, chemistry check, progress chart:** missing today.
- **Team Room:** working style, chat analysed with scikit-learn, and team roles that members can add by hand.
- **Progress data:** tasks the team ticks off, plus GitHub activity.

## Build in four small branches (each ends with something you can click)

### 7a. Three options, team health, chemistry (mostly uses what already exists)
- Backend `/match` returns `options`: the 3 best different teams. The optimiser (CP-SAT) is run again with a rule that forbids the teams already found ("no-good cuts"), so each next team is the best remaining valid one. Each option has score, breakdown, reasons and risk.
- **Team health** card: the existing stall-risk model, shown as Healthy / Watch / At risk with the reasons, plus the score parts (skills, free time, style).
- **Chemistry check:** a small grid of every pair: shared free hours and work-style closeness (both already in the score), with a plain sentence for each pair ("Kabir and Meera share 9 free slots").
- Frontend: three option cards to compare side by side, then "Choose this team".
- Tests: options are valid, different, ordered by score; option 1 equals the old single answer (so nothing regresses).
- Honest note: "top 3 by score" can give teams that differ by only one person. I will require each option to differ from the others by at least one member, and show which person changed. If they still look too alike, we switch to "diverse picks".

### 7b. Teams and the Team Room (light, no chat yet)
- New tables: `teams`, `team_members`, `tasks` (with row-level security: only members of a team can see it).
- Choosing an option creates the team. **Members add or rename team roles by hand** (e.g. "Presenter", "Tester") and assign them.
- Room page: members, **working-style panel** (each person's style and the team's spread), task board (To do / Doing / Done), project info.
- Important design fact: today the match picks from the 120 synthetic cohort students, but logins are `sim0001..sim0100`. For a room, members must be real accounts. So the cohort becomes the same 100 fictional accounts (cohort student N = sim000N). To try the room as two people, log in as two different sim accounts in two browser windows.

### 7c. Chat and scikit-learn analysis
- Group chat inside the team room (text only, members only, stored per team, deleted with the team or the account; no files, no outside links preview).
- **scikit-learn on chat, honestly scoped:** a small model that estimates tone (positive / neutral / tense) from message text (TF-IDF + logistic regression), plus simple counts: who talks, how balanced it is, replies per day. These feed a "collaboration health" line in the room.
- Honest data note: there is no public dataset of student team chats, so the tone model is trained on **synthetic labelled messages that I write**, and every number says so. It shows the pipeline works. It does not prove real students talk like that.
- Privacy rules: consent text updated to say chats are stored; only team members read them; the analysis shows **team-level** signals, never "this person is rude"; no faculty access; delete-my-data removes a student's messages.
- Safety: message length limit, rate limit, and a report button that hides a message from view (no auto-ban).

### 7d. Progress chart with GitHub
- Chart: tasks done over time and per person (from the board).
- GitHub: the team links a **public** repo (owner/name). The backend reads public commit counts from GitHub's public API. No GitHub passwords or tokens from students. Shown as commits per week per linked member username, next to the task chart.
- Limits: GitHub's public API allows 60 calls per hour without a token, so results are cached for 15 minutes. If the repo is private or missing, the chart says so and shows tasks only.

## What I will NOT do
Ask for ERP passwords, read chats outside the team, rank individual students by "niceness", or copy any real chat dataset.

## Honest risks
- Chat is a big safety and privacy topic. It stays minimal and is listed in the threat model.
- The tone model trained on my own synthetic messages will look good on my own test set. I will test on messages written in different wording and report it as a limited result.
- This is about 4 branches of work, roughly as large as Step 6.

## Questions (each has a default, so "approved" alone is enough)
1. **Order.** Default: 7a, 7b, 7c, 7d, each with its own pull request.
2. **Options.** Default: top 3 by score, each differing by at least one member.
3. **Room members.** Default: the same 100 fictional accounts as the cohort; test with two sim logins.
4. **Chat.** Default: text only, team-only, tone estimate at team level only.
5. **GitHub.** Default: public repos only, no tokens.
6. **Quizzes.** Default: one big quiz at the end (as you asked).
