# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # next dev (default port 3000; user often runs on 3001)
npm run build    # production build
npm run start    # serve the production build
npm run lint     # next lint (ESLint, eslint-config-next)
```

There is no test suite. Verification is manual (see the end-to-end walkthrough in `README.md`),
optionally driven with the gstack `browse` skill for headless-browser QA.

## Environment & database setup

- App-level secrets live in `.env.local` (gitignored): `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_ENCRYPTION_KEY`
  (64 hex chars), `NEXT_PUBLIC_APP_URL`.
- Per-user integration keys (Apollo, Anthropic/OpenAI, Instantly/Smartlead) are **not** env
  vars — users save their own via `/config`, encrypted at rest in the DB.
- Apply migrations in `supabase/migrations/` **in order** via the Supabase SQL editor:
  `0001_init.sql` (tables, RLS, profile-on-signup trigger), then `0002_apollo_providers.sql`
  (Apollo/provider columns; drops the retired apify/anymailfinder columns). Schema changes are
  hand-written SQL migration files — there is no Supabase CLI workflow here.

## Architecture

Next.js 14 App Router + Supabase (auth + Postgres with RLS) + Tailwind/shadcn. The product is a
B2B lead pipeline: **find leads → AI-personalize a cold-email first line → export CSV / push to a
sequencer.**

### Demo mode is a first-class concept
Every integration falls back to realistic **mock data** when its API key is absent (`lib/mock/`).
`configFlags()` in [lib/config.ts](lib/config.ts) derives `hasApollo`/`hasAi`/`hasSequencer` from
which keys exist; the UI and the pipeline runner both branch on these so the entire flow is
demoable with zero paid keys. When adding an integration, preserve this fallback.

### Provider toggles
Two integrations are user-selectable, not fixed:
- **AI personalization** — `ai_provider` is `"anthropic"` (Anthropic SDK, `claude-opus-4-8`) or
  `"openai"` (`gpt-4o`). See [lib/integrations/ai.ts](lib/integrations/ai.ts). Keep the Anthropic
  model id `claude-opus-4-8` unless the user explicitly names another.
- **Email sequencer** — `sequencer_provider` is `"instantly"` (per-lead POST) or `"smartlead"`
  (batch). [lib/integrations/sequencer.ts](lib/integrations/sequencer.ts) dispatches on it.

`LeadSource` is `"apollo"` only — Apollo's People Search collapses lead discovery and email
enrichment into one call ([lib/integrations/apollo.ts](lib/integrations/apollo.ts)), which is why
the pipeline has no separate "enrich" stage despite `JobStatus` still listing `"enriching"`.

### The pipeline (the core path)
1. `POST /api/scrape` ([app/api/scrape/route.ts](app/api/scrape/route.ts)) creates a `scrape_jobs`
   row and invokes `runJob()` **fire-and-forget** (not awaited), returning the `jobId`.
2. [lib/pipeline/runner.ts](lib/pipeline/runner.ts) `runJob()` runs with the **service-role
   client** (no auth cookie): `searchPeople` (Apollo) → `personalizeFirstLine` per lead → insert
   `leads`, updating `scrape_jobs.status` at each stage (`scraping` → `personalizing` →
   `completed`/`failed`).
3. The wizard ([components/scrape/wizard.tsx](components/scrape/wizard.tsx)) polls
   `GET /api/scrape/[id]` for staged progress.

This works under `next dev` / a long-lived Node host. On serverless with short timeouts, the
long run must move to a queue/webhook — the staged `scrape_jobs.status` model is already built for
that. See the comment block in `runner.ts`.

### Supabase clients — three variants, used deliberately ([lib/supabase/server.ts](lib/supabase/server.ts))
- `createClient()` — normal server client; reads **and writes/rotates** the auth cookie.
- `createReadOnlyClient()` — authenticates but `setAll` is a **no-op**. Required for high-frequency
  route handlers like the scrape poll: concurrent cookie writes were corrupting the chunked auth
  cookie and silently dropping the session. **Use this for any frequently-polled GET route.**
- `createServiceClient()` — service-role, **bypasses RLS**. Server-only, trusted contexts (the
  runner, `loadUserConfigById`). Never expose decrypted keys or this client to the browser.

Session refresh happens exclusively in middleware on page navigation. `middleware.ts` deliberately
**excludes `/api`** from its matcher to avoid cookie races during polling; `lib/supabase/middleware.ts`
guards the app routes and handles auth redirects.

### Config & encryption
Per-user keys are AES-256-GCM encrypted ([lib/crypto.ts](lib/crypto.ts), `APP_ENCRYPTION_KEY`)
before storage and decrypted only server-side. In `saveUserConfig` ([lib/config.ts](lib/config.ts)):
`undefined` for a key field leaves it unchanged, `""` clears it, a value re-encrypts. Decrypted
config must never cross to a Client Component — load it in Server Components/Actions and pass only
`ConfigFlags` (booleans + provider names) to the client.

### Routes
- Authenticated pages live under the `app/(app)/` route group (shared dark-sidebar dashboard
  layout): `/config`, `/scrape`, `/orders`, `/orders/[id]`. Public: `/` (landing), `/login`,
  `/signup`. Auth uses Server Actions in `app/auth/actions.ts`.
- Page data is read directly in Server Components via the RLS-scoped `createClient()`; API routes
  exist mainly for the fire-and-forget kickoff, polling, CSV export, and sequencer push.

## Design system
Dark sidebar `#0E0E10`, light app bg `#F6F6F3`, white cards, lime/chartreuse accent `#CFF245`
(primary buttons, chart fills, highlighted stat cards). Tokens are CSS variables in
`app/globals.css` + `tailwind.config.ts`, consumed by shadcn/ui primitives in `components/ui/`.
