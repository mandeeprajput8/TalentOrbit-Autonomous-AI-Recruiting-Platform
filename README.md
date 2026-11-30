<div align="center">

<img src="./public/logo.png" alt="TalentOrbit Logo" width="110" />

# TalentOrbit

### The Full-Stack Autonomous AI Recruiting Firm

*An agent-run recruiting platform that handles intake, real-time sourcing, evidence-based scoring, personalized outreach, and 72-hour follow-ups—keeping humans in the loop only for high-stakes judgment.*

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini API](https://img.shields.io/badge/Google-Gemini_API-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)

[Live Demo (`/demo`)](#-product-walkthrough) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [Pitch Script](./DEMO_SCRIPT.md)

<br />

<img src="./public/screenshots/hero.png" alt="TalentOrbit Landing Hero" width="100%" />

</div>

---

## 🌟 Why TalentOrbit?

Traditional tech recruiting agencies charge **\$25,000 – \$40,000 per hire** (25% of base salary), take **21 – 45 days**, and blast senior engineers with generic LinkedIn spam.

**TalentOrbit** replaces legacy staffing workflows with a coordinated team of AI agents:

| Stage | What TalentOrbit Does |
| :--- | :--- |
| **1. Brief Intake & Spec Normalization** | Converts raw founder notes into machine-executable search specs via Gemini. |
| **2. Real-Time Sourcing** | Queries the **Crustdata API** (`/person` & `/company/enrich`) with a 24h credit-saving cache. |
| **3. Evidence-Based Scoring** | Scores candidates `0–100` with technical rationales and tenure-stability risk flags. |
| **4. Human Approval Gate** | Halts before any outreach is sent—awaiting 1-tap sign-off in the UI, Slack, or Telegram. |
| **5. Personalized Outreach** | Drafts engineer-to-engineer messages referencing real projects and company momentum. |
| **6. Automated 72h Follow-Ups** | Native Vercel Cron jobs (`/api/cron/followups`) monitor replies and queue polite bumps. |
| **7. Weekly Recruiting Digest** | Dispatches pipeline ROI metrics (`/api/cron/weekly-report`) to Slack or Telegram. |

---

## 📸 Product Walkthrough

### 7-Stage Autonomous Pipeline
Interactive scroll-driven pipeline illustrating how briefs move from raw requirements to vetted candidate shortlists.

<img src="./public/screenshots/pipeline.png" alt="TalentOrbit 7-Stage Pipeline" width="100%" />

---

### Unit Economics & Speed Comparison
Side-by-side breakdown comparing legacy recruiting agencies against TalentOrbit's autonomous pipeline.

<img src="./public/screenshots/comparison.png" alt="Traditional Agency vs TalentOrbit" width="100%" />

---

### Live Agent Run & Human Judgment Gate (`/demo`)
Watch the agent orchestration graph stream live progress across Brief Parsing, Crustdata Sourcing, AI Scoring, and the Human Approval Gate before any outreach is dispatched.

<img src="./public/screenshots/demo.png" alt="TalentOrbit Live Agent Demo" width="100%" />

---

### AI Job Brief Parser (`/brief`)
Drop in raw hiring notes or load a sample brief—Gemini normalizes role titles, target companies, skills, and seniority into structured search criteria.

<img src="./public/screenshots/brief.png" alt="TalentOrbit Job Brief Intake" width="100%" />

---

### HR Portal & Pre-Seeded Workspaces (`/login`)
Supabase-backed authentication with HMAC-signed session cookies (`talentorbit_session`) and one-click demo logins for seeded companies.

<img src="./public/screenshots/login.png" alt="TalentOrbit HR Login Portal" width="100%" />

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router), React 18, TypeScript |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide Icons, Canvas particle network |
| **People & Company Data** | Crustdata API (`https://api.crustdata.com`) with 24-hour in-memory cache |
| **LLM Engine** | Google Gemini API (`gemini-2.5-flash-lite` / `gemini-flash-latest`) with heuristic fallback |
| **Database & Auth** | Supabase Postgres (`@supabase/supabase-js`) + `scrypt` / HMAC-SHA256 sessions |
| **Automation & Cron** | Native Next.js API Routes, Vercel Cron (`vercel.json`), Slack & Telegram Webhooks |

---

## 📁 Architecture

```text
TalentOrbit/
├── app/
│   ├── (landing)/page.tsx         # Hero, GlowingPipeline & agency comparison
│   ├── brief/page.tsx             # Job brief submission & AI spec parser
│   ├── demo/page.tsx              # Live agent orchestration & Human Judgment Gate
│   ├── emails/page.tsx            # Demo outreach & rejection email inbox
│   ├── login/page.tsx             # HR sign-in / registration & seeded demo cards
│   └── api/
│       ├── auth/                  # login, logout, register, me
│       ├── brief/ & briefs/       # AI spec normalization & saved brief history
│       ├── sourcing/              # Crustdata people & company enrichment
│       ├── scoring/               # Evidence-based candidate scoring
│       ├── outreach/              # Personalized drafting & safe demo dispatch
│       ├── webhook/approval/      # Slack / Telegram Human Gate notifications
│       └── cron/                  # followups (every 6h) & weekly-report (Mon 9am)
├── components/
│   ├── animations/                # AgentFlowDiagram, GlowingPipeline, NetworkCanvas, ScoreRing
│   ├── dashboard/                 # CandidateShortlist, FunnelMetrics, LiveAgentTracker, OutreachDrawer, ResponsesInbox
│   ├── landing/                   # Hero, RecruiterComparison, Footer
│   └── layout/                    # NavbarLinks, NavAuthBadge, ThemeToggle
├── db/
│   └── schema.sql                 # Supabase schema (companies, hr_users, job_briefs)
├── lib/
│   ├── auth.ts                    # Password hashing (scrypt) & HMAC session cookies
│   ├── automation.ts              # Slack/Telegram webhooks, 72h follow-ups, weekly digest
│   ├── crustdata.ts               # Crustdata API client + mock fallback dataset
│   ├── db.ts                      # Supabase client + in-memory fallback store
│   ├── llm.ts                     # Gemini JSON client + deterministic fallback engine
│   └── storage.ts                 # Browser localStorage/sessionStorage persistence
├── public/
│   ├── logo.png                   # TalentOrbit brand mark
│   └── screenshots/               # Application UI screenshots
└── vercel.json                    # Vercel Cron schedule configuration
```

---

## ⚡ Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/mandeeprajput8/TalentOrbit-Autonomous-AI-Recruiting-Platform.git
cd TalentOrbit-Autonomous-AI-Recruiting-Platform
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```

Key variables in `.env`:
```env
# Optional — falls back to cached/heuristic simulation when omitted
CRUSTDATA_API_KEY="your_crustdata_api_key"
GEMINI_API_KEY="your_gemini_api_key"

# App & Vercel Cron
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=replace-with-cron-secret

# Optional — Slack / Telegram Human Gate & Weekly Digest alerts
SLACK_WEBHOOK_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

# Safe Demo Mode (routes all outreach to a simulated test inbox)
NEXT_PUBLIC_DEMO_MODE=true
DEMO_TEST_INBOX=recruiting-demo@talentorbit.ai

# Optional — Supabase persistence (falls back to in-memory store if omitted)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SESSION_SECRET=replace-with-random-secret
```

### 3. (Optional) Initialize Supabase Tables
If connecting Supabase, run [db/schema.sql](./db/schema.sql) once in your **Supabase Dashboard → SQL Editor** to create `companies`, `hr_users`, and `job_briefs`.

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ Privacy & Responsible AI

- **Safe Demo Mode by Default:** With `NEXT_PUBLIC_DEMO_MODE=true`, all outreach and rejection emails route to `recruiting-demo@talentorbit.ai` and are inspectable on `/emails`.
- **Human-in-the-Loop Gate:** No candidate outreach is dispatched without explicit human approval.
- **Resilient Fallbacks:** Every external integration (Crustdata, Gemini, Supabase, Slack/Telegram) degrades gracefully so demos and local testing work even offline or without API keys.

---

## 🎬 Pitch Script
See [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) for the 3-minute live demo walkthrough script.
