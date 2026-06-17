# LeadFlow — Lead Scraper SaaS

Scrape, enrich, and personalize B2B sales leads, then export them as ready-to-send CSVs
for cold outreach. Next.js 14 (App Router) + Supabase + Tailwind/shadcn.

## What it does

- **Landing** (`/`) — marketing page (Skrapp-inspired copy).
- **Auth** (`/login`, `/signup`) — Supabase email/password.
- **Config** (`/config`) — save per-user API keys, encrypted at rest:
  - **Apollo.io** for lead sourcing (finds leads + verified emails in one call)
  - **AI personalization** — toggle between **Anthropic** or **OpenAI** (uses the selected
    provider's key) + a first-line prompt + a "use web context" toggle
  - **Email sequencer** — toggle between **Instantly** or **Smartlead** (uses the selected key)
- **Scrape** (`/scrape`) — pipeline: input → find leads (Apollo: search + email enrichment in
  one call) → AI first-line personalization → export.
- **Orders** (`/orders`, `/orders/[id]`) — history dashboard + per-order leads, CSV export, and
  push-to-sequencer (Instantly/Smartlead).

### Demo mode

Every integration falls back to realistic **mock data** when its API key is absent, so the full
flow is demoable without any paid keys. Add keys in `/config` to run live.

## Setup

1. **Install**
   ```bash
   npm install
   ```

2. **Create a Supabase project**, then run the migrations in the SQL editor in order:
   `supabase/migrations/0001_init.sql` (tables, RLS, profile-on-signup trigger) then
   `supabase/migrations/0002_apollo_providers.sql` (Apollo + provider columns). For instant
   access, disable email confirmation under Supabase → Authentication → Providers → Email.

3. **Environment** — copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   APP_ENCRYPTION_KEY=...   # 64 hex chars: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Per-user integration keys (Apollo, Anthropic/OpenAI, Instantly/Smartlead) are **not** set
   here — users save their own via `/config`.

4. **Run**
   ```bash
   npm run dev
   ```

## End-to-end walkthrough

Sign up → you land on `/config` → (optionally add keys) → `/scrape`: enter search params →
watch the staged progress (works in demo mode with no keys) → leads appear → **Export CSV** →
`/orders` lists the job → open it for the leads table and push-to-sequencer.

## Notes

- The pipeline runs fire-and-forget from `POST /api/scrape` and the UI polls
  `GET /api/scrape/[id]`. In `next dev` / a long-lived Node host this runs to completion; on
  serverless platforms with short function timeouts, move long runs to a queue/webhook
  (the staged `scrape_jobs.status` model is already compatible). See `lib/pipeline/runner.ts`.
- AI personalization uses the provider selected in `/config`: Anthropic (`claude-opus-4-8` via
  the Anthropic SDK) or OpenAI (`gpt-4o`). Each integration falls back to mock data when its key
  is absent (demo mode).
