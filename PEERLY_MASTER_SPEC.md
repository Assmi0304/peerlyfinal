# PEERLY — MASTER PRODUCT SPECIFICATION

**Status:** Vision Locked  
**Purpose:** Single source of truth for every future AI coding/design agent.

---

## 1. PRODUCT IDENTITY

**Product:** Peerly

**Core idea:**

> A college-exclusive peer discovery and collaboration platform where students find the right people, form stronger teams, and build together.

Peerly combines:

- Peer discovery
- Professional student profiles
- Collaboration posts
- AI matchmaking
- Direct messaging
- Group chatrooms
- Team formation
- AI team-strength analysis
- Collaboration workspace
- Leaderboard/gamification

### Core product loop

```text
DISCOVER
   ↓
MATCH
   ↓
CONNECT
   ↓
FORM TEAM
   ↓
ANALYZE TEAM
   ↓
COLLABORATE
```

Peerly is **not a dating app**.

It should feel closer to:

> **professional networking + student collaboration + intelligent team formation**

---

## 2. TARGET USERS

Peerly initially operates as a **college-restricted platform**.

### Initial scope

One college/community at a time.

Students register using:

- College roll number
- University roll number
- Normal email

Example:

```text
College:
PSIT

College Roll No:
XX

University:
AKTU

University Roll No:
XX
```

The architecture should allow expansion to multiple colleges later, but the first implementation should prioritize a single-college environment.

---

## 3. IDENTITY SYSTEM

Traditional profile photographs are **not required**.

Every student has a customizable avatar.

Profile identity consists of:
### AI-Generated Avatar Identity

Peerly does not require students to use a real profile photograph.

Instead, each student can create a personalized avatar that becomes their visual identity across the platform.

The avatar experience should be inspired by the ease and personalization of modern avatar creators such as Snapchat/Bitmoji, but Peerly must maintain its own visual identity and implementation.

#### Avatar Creation Flow

Student
→ Create Avatar
→ Customize appearance/preferences
→ AI generates avatar
→ Student previews result
→ Regenerate / Edit
→ Confirm Avatar
→ Avatar becomes Peerly identity

#### Avatar Usage

The generated avatar can appear across:

- Student profile
- Discover cards
- Collaboration posts
- Connections
- Chat
- Chatrooms
- Team members
- Leaderboard
- Notifications

#### Product Principles

- No mandatory real profile photo
- Avatar should feel personal and recognizable
- Student controls whether to regenerate/edit the avatar
- Avatar generation should not expose sensitive personal information
- The avatar system should feel playful and Gen-Z friendly while remaining professional enough for an academic collaboration platform
- The avatar experience must remain visually consistent with Peerly's minimal editorial + electric-blue brand
- Avatar
- Name
- College
- Branch
- Year
- Skills
- Interests
- Goals
- Experience
- Availability
- Projects
- Hackathons/competitions
- Preferred roles

Profiles should look like **professional student identity cards**, not dating profiles.

---

## 4. PEERLY BRAND EXPERIENCE

## Loading screen — LOCKED

The Peerly loading experience is a **~5-second cinematic brand intro**.

### 0–1 second

Pure black screen.

Very subtle atmospheric movement begins.

### 1–3.5 seconds

The lowercase handwritten word:

> **peerly**

is progressively written/revealed at the exact center.

It should feel as though someone is writing the word.

### Simultaneously

Numerous **tiny transparent/translucent visual fragments** float subtly around the wordmark.

Examples:

- tiny code symbols
- AI symbols
- chat indicators
- connection nodes
- abstract avatars
- collaboration symbols
- project/document fragments
- skill indicators

These elements must remain:

- very small
- low opacity
- subtle
- secondary
- spatially distributed

### 3.5–4.5 seconds

The `peerly` wordmark finishes.

The floating ecosystem fragments continue subtle movement.

### 4.5–5 seconds

Movement settles.

The interface transitions smoothly into the homepage.

### Brand rules

The user should notice:

> **PEERLY**

before noticing the floating elements.

The animation should feel:

- cinematic
- premium
- intelligent
- minimal
- confident

Never use:

- loading spinner
- progress bar
- giant logo
- bouncing logo
- excessive particles
- childish animation
- excessive neon

The animation can take inspiration from the **cinematic reveal philosophy** of major premium technology/streaming intros, but must remain an original Peerly animation.

---

## 5. VISUAL IDENTITY

### Overall style

**Minimal Editorial + Premium Technology**

Peerly should feel:

- sophisticated
- typography-driven
- clean
- premium
- intelligent
- youthful but mature
- cinematic

It should **not** look like a generic college website.

---

## 6. COLOR SYSTEM

### Primary

```text
Black       #000000
Dark        #0B0D10
Surface     #11151A
White       #FFFFFF
Text Muted  #A7ADB5
Text Dim    #6F7680
```

### Brand accent

```text
Electric Blue #2563FF
Bright Blue   #3B82FF
```

Blue is an accent.

It should NOT dominate the entire interface.

Use blue for:

- CTAs
- active states
- links
- AI indicators
- match scores
- important interactions
- Peerly identity

Avoid:

- rainbow gradients
- purple-heavy design
- excessive neon
- blue backgrounds everywhere

---

## 7. TYPOGRAPHY

### UI typography

Use a modern premium sans-serif such as:

- Inter
- Geist
- equivalent modern grotesk

### Wordmark

`peerly` uses an elegant handwritten/cursive treatment.

Cursive is restricted to:

- loading experience
- wordmark
- rare brand moments

Never use cursive for normal UI text.

---

## 8. CARD SYSTEM

Default:

### Solid premium cards

Characteristics:

- dark surfaces
- subtle borders
- restrained shadows
- moderate corner radius
- generous internal spacing

Glassmorphism should **not** be used everywhere.

Use subtle glass/blur treatment selectively for:

- AI match cards
- AI insights
- special system moments

---

## 9. AVATAR SYSTEM

Peerly uses customizable illustrated avatars.

Style:

- modern
- expressive
- clean
- diverse
- slightly playful
- professional

Avoid childish cartoon styling.

Avatars appear in:

- profiles
- discovery
- matches
- chat
- teams
- leaderboard
- collaboration rooms

---

## 10. HOMEPAGE

Homepage structure:

```text
CINEMATIC LOADING
       ↓
NAVIGATION
       ↓
HERO
       ↓
HOW PEERLY WORKS
       ↓
CORE FEATURES
       ↓
AI MATCHING
       ↓
TEAM STRENGTH
       ↓
COLLABORATION
       ↓
FINAL CTA
       ↓
FOOTER
```

### Hero message

Core positioning:

> Find your people. Build something together.

The exact copy can be refined later, but the message must communicate:

**discover people + build teams + collaborate.**

---

## 11. CORE FEATURES

### 11.1 Student Profiles

Each profile includes:

- Avatar
- Name
- College
- Branch
- Year
- Skills
- Interests
- Goals
- Experience
- Availability
- Projects
- Hackathons
- Preferred roles

---

### 11.2 Discover

Students can discover peers based on:

- Skills
- Interests
- Roles
- Goals
- Branch
- Year
- Experience
- Availability

Cards should feel closer to a professional networking profile than a social-media post.

---

## 12. COLLABORATION POSTS

Students can publish requirements.

Example:

> **Looking for an ML engineer for our hackathon team.**

A post may contain:

- Project
- Required roles
- Required skills
- Experience preference
- Availability
- Team size
- Description
- Deadline

Other students can express interest.

---

## 13. AI MATCHING

Peerly recommends relevant students.

Initial conceptual scoring:

```text
Skill compatibility
Role compatibility
Interest compatibility
Availability compatibility
Experience compatibility
Goal/project compatibility
```

The exact weighting can be refined during implementation.

Example:

```text
94% MATCH
```

The system should also explain *why*.

Example:

> Strong React experience, complementary backend skills, and compatible availability make this a high-potential collaboration.

AI must explain scores rather than randomly generating percentages.

---

## 14. CONNECTIONS

Students can:

- Send connection requests
- Accept/reject requests
- View connections
- Start conversations

---

## 15. DIRECT MESSAGING

Students can privately message connections.

Required states:

- Empty chat
- Active chat
- Typing/loading state
- Error state
- Unread state

---

## 16. GROUP CHATROOMS

Peerly supports multiple group chatrooms.

Examples:

- Hackathon room
- Project room
- Team room
- Interest room

Rooms contain:

- Members
- Messages
- Shared context
- Basic collaboration information

---

## 17. TEAM FORMATION

Students can create teams.

Example:

```text
VISIONX

Frontend → Member A
Backend  → Member B
ML       → Member C
UI/UX    → Member D
```

Team functionality:

- Create team
- Invite member
- Accept invitation
- Remove member
- Leave team
- Team roles
- Team description
- Team goals

---

## 18. AI TEAM STRENGTH

After team formation, Peerly evaluates the team.

Example:

```text
TEAM STRENGTH
91 / 100
```

Potential dimensions:

```text
Skill Coverage
Role Balance
Experience
Availability
Project Alignment
```

Example:

```text
Skill Coverage       94
Role Balance         90
Experience           86
Availability         91
Project Alignment    95
```

AI identifies weaknesses.

Example:

> Your team has strong technical coverage but lacks dedicated UI/UX expertise.

It can recommend:

> Consider adding a UI/UX specialist.

---

## 19. COLLABORATION ROOM

Once a team is formed, it can enter a collaboration workspace.

Potential components:

- Team overview
- Members
- Tasks
- Kanban
- Chat
- Progress
- Files
- Project information
- AI team insights

Peerly should continue providing value **after the teammate is found**.

This is a major product differentiator.

---

## 20. LEADERBOARD

Peerly includes a leaderboard to encourage meaningful participation.

Potential signals:

- Collaboration
- Projects
- Team contribution
- Helpful interactions
- Completed activities
- Community participation

Avoid making the leaderboard purely popularity-based.

---

## 21. NOTIFICATIONS

Support notifications for:

- Connection requests
- Accepted connections
- Messages
- Collaboration interest
- Team invitations
- Team updates
- AI recommendations

---

## 22. ADMIN / MODERATION

Admin capabilities should eventually include:

- Student management
- College management
- Report management
- Content moderation
- User suspension
- Team/post moderation
- Basic analytics

Admin functionality should remain separate from the student experience.

---

## 23. INITIAL DATA STRATEGY

### First implementation:

**Mock/seed data.**

Do not immediately depend on real users.

Create realistic mock students representing different:

- branches
- skills
- roles
- interests
- years
- experience levels

The mock system must behave like a real product.

Later:

```text
Mock Repository
      ↓
Real Repository
      ↓
PostgreSQL
```

The UI should not need to be rewritten when this happens.

---

## 24. TECHNICAL DIRECTION

### Frontend

- React 19 + Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion

### State

- Zustand where client-side state is required

### Validation

- Zod

### Backend

Express/Node.js API layer

Architecture should use:

```text
UI
 ↓
Hooks
 ↓
Services
 ↓
Repositories
 ↓
Database
```

Avoid putting business logic directly inside UI components.

---

## 25. FUTURE BACKEND

When moving from mock → real:

### Database

PostgreSQL

### ORM

Prisma

### Authentication

College-aware authentication/authorization.

### Realtime

Supabase Realtime or equivalent.

### Storage

Supabase Storage or equivalent.

### AI

Gemini/API-based AI layer.

AI providers should be abstracted behind services so the product is not permanently tied to one provider.

---

## 26. PAGE / SCREEN MAP

### Public

```text
/
 /login
 /signup
 /about
```

### Student

```text
/dashboard
/discover
/profile
/profile/edit
/posts
/posts/create
/matches
/connections
/messages
/chatrooms
/teams
/teams/[id]
/collaboration/[id]
/leaderboard
/notifications
/settings
```

### Admin

```text
/admin
/admin/users
/admin/posts
/admin/reports
/admin/teams
```

Exact routing can evolve with architecture, but the information architecture must remain coherent.

---

## 27. DEVELOPMENT PRINCIPLE

Peerly must be built **incrementally**.

Never ask an AI coding agent:

> “Build the entire Peerly application.”


Instead:

```text
PHASE
 ↓
IMPLEMENT
 ↓
RUN
 ↓
TEST
 ↓
REVIEW
 ↓
FIX
 ↓
COMMIT
 ↓
NEXT PHASE
```

Each phase must preserve existing functionality.

---

## 28. GIT RULES

GitHub is the **source of truth**.

Recommended milestone tags:

```text
v0.1-foundation
v0.2-core-ui
v0.3-discovery
v0.4-matching
v0.5-teams
v0.6-collaboration
v0.7-real-backend
v1.0-peerly
```

Every completed phase must have a clean commit.

Never allow an AI agent to rewrite unrelated working features without explicit instruction.

---

## 29. AI CODING AGENT RULES

Every AI coding agent must:

1. Read `PEERLY_MASTER_SPEC.md` before coding.
2. Understand the current repository before modifying it.
3. Implement only the requested phase.
4. Avoid unnecessary dependencies.
5. Avoid rewriting unrelated code.
6. Preserve existing functionality.
7. Follow the established design system.
8. Use reusable components.
9. Keep business logic outside UI components.
10. Validate inputs.
11. Handle loading/error/empty states.
12. Write maintainable TypeScript.
13. Run lint/build/tests before declaring completion.
14. Report exactly what was changed.
15. Report known limitations.
16. Never silently change product requirements.

---

## 30. DESIGN AGENT RULES

AI design tools must preserve:

```text
BLACK / WHITE
+
ELECTRIC BLUE
+
MINIMAL EDITORIAL
+
PREMIUM TYPOGRAPHY
+
CINEMATIC MOTION
```

Never reinterpret Peerly as:

- dating app
- generic social network
- generic SaaS dashboard
- colorful student portal

---

## 31. 28-PHASE DEVELOPMENT ROADMAP

```text
01  Project foundation
02  Design system
03  Data architecture + seed data
04  Authentication/onboarding
05  Student profiles
06  Dashboard
07  Discover
08  Collaboration posts
09  Interest/application flow
10  AI matchmaking
11  Connections
12  Direct messaging
13  Group chatrooms
14  Team formation
15  AI team strength
16  Collaboration workspace
17  Leaderboard
18  Notifications
19  Admin/moderation
20  PostgreSQL + Prisma
21  Real authentication
22  Real AI integration
23  Realtime + storage
24  Automated testing
25  Security audit
26  Performance + accessibility
27  Final UI/UX polish
28  GitHub documentation + deployment
```

---

## 32. DEFINITION OF DONE

A phase is NOT complete merely because the AI generated code.

A phase is complete only when:

```text
Feature implemented
      +
Existing features still work
      +
UI is responsive
      +
Loading states handled
      +
Error states handled
      +
Empty states handled
      +
TypeScript valid
      +
Lint passes
      +
Build passes
      +
Relevant tests pass
      +
Git commit created
```

---

## 33. FINAL PRODUCT VISION

Peerly should ultimately feel like:

> **The place where college students find the people they need to build the things they want to build.**

The product should make the journey:

```text
“I need someone.”
       ↓
“Peerly found them.”
       ↓
“We connected.”
       ↓
“We formed a team.”
       ↓
“Our team is strong.”
       ↓
“We are building together.”
```

That is the product.

The goal is **not to build another social network**.

The goal is to build a **student collaboration ecosystem powered by intelligent peer discovery and team formation.**

---

## 34. MASTER PRINCIPLE

Whenever there is a conflict between:

**more features**

and

**better product experience**

choose:

> **better product experience.**

Whenever there is a conflict between:

**visual effects**

and

**clarity**

choose:

> **clarity.**

Whenever there is a conflict between:

**AI-generated complexity**

and

**maintainable engineering**

choose:

> **maintainable engineering.**

And whenever a future AI agent is unsure what Peerly should be:

> **STOP. READ THIS SPECIFICATION. PRESERVE THE VISION.**
