# Peerly — College-Exclusive Peer Discovery & Collaboration Platform

> **"Find your people. Build something together."**

Peerly is a college-exclusive peer discovery and team formation platform where students find complementary collaborators, assemble balanced multidisciplinary teams, and build high-impact projects and hackathon submissions.

---

## Current Status: Phases 1–11.5 Completed & Verified

This repository implements **Phases 1 through 11.5** of the Peerly development roadmap as defined in `PEERLY_MASTER_SPEC.md` and `PHASE.md`:

- Phase 1 — Project Foundation & Brand Intro: **COMPLETED & VERIFIED**
- Phase 2 — Design System & Core UI Primitives: **COMPLETED & VERIFIED**
- Phase 3 — Mock Data Layer & Application Shell: **COMPLETED & VERIFIED**
- Phase 4 — College-Restricted Institutional Authentication: **COMPLETED & VERIFIED**
- Phase 5 — Progressive Student Onboarding Flow: **COMPLETED & VERIFIED**
- Phase 6 — Canonical Peerly Avatar Identity System: **COMPLETED & VERIFIED**
- Phase 7 — Student Dashboard & Peer Discovery: **COMPLETED & VERIFIED**
- Phase 8 — Collaboration Posts CRUD: **COMPLETED & VERIFIED**
- Phase 9 — Post Discovery + Engagement (Search, Filters, Bookmarks, Collaboration Interest): **COMPLETED & VERIFIED**
- Phase 10 — AI Peer Matching Foundation (Deterministic 5-Dimension Synergy Engine): **COMPLETED & VERIFIED**
- Phase 11 — Connections Network (Request, Approval, Connected, Decline & Removal Lifecycle): **COMPLETED & VERIFIED**
- Phase 11.5 — Architecture, Accessibility, Performance & Testing Hardening: **COMPLETED & VERIFIED**

---

## Tech Stack

- **Framework:** React 19 + Vite + TypeScript (strict mode, zero `as any`)
- **Routing:** React Router v7 Data Router (`createBrowserRouter`) with `React.lazy`, `Suspense`, and route-level error boundaries
- **Styling & Fonts:** Tailwind CSS v4 with self-hosted `@fontsource` fonts (`Inter`, `Plus Jakarta Sans`, `Caveat`, `Playfair Display`)
- **Animations:** Motion (`motion/react`) wrapped in `<MotionConfig reducedMotion="user">`
- **Icons:** Lucide React
- **Architecture:** `UI → Components → Hooks → Services → Repositories → API Client (src/lib/api)`
- **Testing & Quality:** ESLint, `tsc --noEmit`, Vitest + React Testing Library, Playwright E2E

---

## Peerly Design Tokens

Peerly adheres to a **Minimal Editorial + Premium Technology** visual philosophy:

- **Black & Dark Surfaces:** `#000000`, `#0B0D10`, `#11151A`
- **Electric Blue Accents:** `#2563FF`, `#3B82FF`, `#38BDF8`
- **Text Hierarchies:** Pure White (`#FFFFFF`), Muted (`#A7ADB5`), Accessible Dim (`#8E97A4`)
- **Brand Wordmark:** Handwritten/cursive `peerly` (lowercase)

---

## Project Structure

```text
├── PEERLY_MASTER_SPEC.md       # Master specification and single source of truth
├── PHASE.md                    # 28-phase roadmap and status matrix
├── e2e/                        # Playwright end-to-end tests
├── src/
│   ├── types/                  # Domain, route, match, post, and connection types
│   ├── lib/
│   │   ├── api/                # REST API client & VITE_API_BASE_URL configuration
│   │   ├── constants/          # Theme tokens, avatar defaults, route metadata
│   │   └── utils/              # Utility helpers (cn)
│   ├── data/mock/              # Seed datasets (students, institutions, posts, matches, teams)
│   ├── repositories/           # Mock sessionStorage + REST API repository transports
│   ├── services/
│   │   ├── ai/                 # Mock AI service boundary (no browser AI API keys or SDKs)
│   │   ├── matching/           # Deterministic 5D matching engine & profile completeness
│   │   └── *.ts                # Auth, avatar, post, connection, and student services
│   ├── hooks/                  # Custom state & domain logic hooks
│   ├── components/             # Modular UI primitives & domain feature components
│   ├── pages/                  # Lazy-loaded route pages (< 400 lines each)
│   ├── routes.tsx              # React Router data router configuration
│   ├── App.tsx                 # Root application shell, providers & MotionConfig
│   ├── main.tsx                # Entry point with self-hosted font imports
│   └── index.css               # Tailwind v4 tokens & vector stroke animations
├── eslint.config.js
├── playwright.config.ts
├── vitest.config.ts
└── tsconfig.json
```

---

## Environment Configuration

Copy `.env.example` to `.env` if connecting to a REST backend:

```bash
VITE_API_BASE_URL=""
```

When `VITE_API_BASE_URL` is empty, repositories automatically use deterministic client-side `sessionStorage` transports.

---

## Getting Started

### 1. Installation

```bash
npm install
```

### 2. Run Locally

```bash
npm run dev
```

The application starts on `http://localhost:3000`.

### 3. Linting, Testing & Production Build

```bash
npm run lint      # ESLint + strict TypeScript check (tsc --noEmit)
npm run test      # Vitest + React Testing Library unit & component tests
npm run test:e2e  # Playwright end-to-end tests
npm run build     # Optimized Vite production bundle with code splitting
```

---

## Next Roadmap Phase

**Phase 12 — Direct 1:1 Messaging**
- Active conversation list & unread counters
- Message thread viewer with delivery states & read indicators
- Code snippet & attachment foundation
