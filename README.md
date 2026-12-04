# YUGA — The Universe of Design

**Imagine. Create. Explore.** YUGA is an AI-powered creative ecosystem: five specialised universes — **Fashion, Architecture, Accessories, Interior and Digital** — sharing one account, one credit wallet, one creative library and one AI layer.

## Status — what works today

| Area | Status |
| --- | --- |
| Public site (home, universes ×5, how it works, showcase, pricing, about, FAQ, contact, legal) | ✅ Live |
| Accounts — sign up, sign in, email verification, password recovery, sign out | ✅ Implemented (Supabase Auth) |
| Dashboard, Studio (5 domain-specific workspaces), Library, Projects, Account | ✅ Implemented |
| Server-side credit wallet + ledger, idempotent reserve / automatic refund | ✅ Implemented and tested in the database |
| Private storage for uploads and creations (signed URLs) | ✅ Implemented |
| AI image generation (Fashion, Architecture, Accessories, Interior) | ⚙️ Ready — needs `OPENAI_API_KEY` + `SUPABASE_SERVICE_ROLE_KEY` |
| Digital Universe product plans (requirements → features → screens → data model → stack → launch) | ⚙️ Ready — needs the same keys |
| Contact form delivery | ⚙️ Ready — Resend and/or Supabase |
| Paid plans, checkout, credit purchases | 🗺 Roadmap — shown as "coming soon", nothing can be bought |
| Digital: UI generation, code generation, testing, deployment | 🗺 Roadmap — labelled as such in the product |
| Community showcase of shared creations, teams | 🗺 Roadmap |

Nothing is simulated: without provider keys, workspaces say generation isn't configured and **no credits are used**.

## Stack

Next.js 16 (App Router, `src/proxy.ts`) · React 19 · TypeScript · Tailwind CSS 4 · Three.js / React Three Fiber / Drei · GSAP · Framer Motion · Supabase (Auth, Postgres + RLS, Storage) · Zod · Vitest · Vercel.

## Architecture

```
src/
  app/
    (site)/       Public site — cinematic chrome (nav, footer, 3D)
      universes/[slug]  One page per universe
    (auth)/       login · signup · forgot-password · reset-password
    (app)/        Signed-in platform: dashboard · studio/[universe] · library · account
      actions.ts  Server actions (projects, creations, profile) — validated, RLS-scoped
    api/generate  Generation endpoint (auth → validate → service)
    api/uploads   Private reference-image uploads (content-sniffed)
    api/contact   Contact form
    auth/         callback (email links) · signout (POST)
  config/
    universes.ts  ★ Single source of truth for the five universes:
                  categories, workspace fields, examples, cost, roadmap, 3D look
    plans.ts      Plan catalogue (no invented prices)
  lib/
    ai/           Provider-agnostic AI layer
      types.ts      ImageProvider / TextProvider interfaces
      registry.ts   Picks providers from env (add providers without touching app code)
      providers/    openai.ts (fetch-based, retries, safe errors)
      prompts.ts    Per-universe prompt engineering (pure, unit-tested)
    generation/service.ts  Jobs → credit reserve → provider → private storage → creation; refund on failure
    supabase/     server.ts (session + service-role clients) · browser.ts · config.ts
    data.ts       RLS-scoped read helpers + batched signed URLs
  components/     app/ (shell, workspace, library, plan view) · universe/ · home/ · ui/ ...
  scenes/         3D universe (React Three Fiber)
supabase/migrations/   Versioned SQL (applied to project `YUGA`)
tests/                 Vitest
```

### How a generation works

1. `POST /api/generate` verifies the session and validates the body (Zod).
2. If the AI provider or server key is missing → `503`, **nothing is charged**.
3. A `generation_jobs` row is created with the client's **idempotency key** (`unique(user_id, idempotency_key)`) — retries return the original result.
4. `yuga_reserve_credits` atomically debits the wallet (row lock; ledger entry unique per job).
5. The universe's prompt builder constructs the request; the provider runs.
6. Images go to the **private** `yuga-private` bucket; plans are validated against a schema.
7. On any failure the job is marked failed and `yuga_refund_credits` refunds **exactly once**.

Cross-universe creation: any creation can be opened in another universe (`/studio/{universe}?from={id}`); its aesthetic is carried into the new prompt and the lineage is stored (`source_creation_id`).

### Data model (Postgres, RLS on every table)

`profiles` · `universes` · `projects` (also collections) · `creations` · `uploaded_assets` · `generation_jobs` · `credit_accounts` (wallet) · `credit_transactions` (ledger) · `subscriptions` · `payments` · `notifications` · `enquiries`. Legacy `designs` is kept untouched.

Security highlights:
- Users can **read only their own rows**; they can curate creations (`title`, `project_id`, `is_favorite`) but never insert or rewrite results.
- Credit functions are `SECURITY DEFINER` and executable **only by the service role** (the previous app's self-refund hole was closed).
- Storage buckets are private; files are served via 1-hour signed URLs.
- Uploads are validated by magic bytes (PNG/JPEG/WebP, ≤10 MB); rate limits on generation and uploads.
- Post-login redirects only accept same-origin paths.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Supabase publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Jobs, credits, uploads, private storage writes |
| `OPENAI_API_KEY` | **server only** | AI images + Digital plans |
| `OPENAI_IMAGE_MODEL` / `OPENAI_TEXT_MODEL` | server | Optional model overrides (defaults `gpt-image-1` / `gpt-4.1-mini`) |
| `AI_IMAGE_PROVIDER` / `AI_TEXT_PROVIDER` | server | Provider selection (default `openai`) |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL (falls back to Vercel's production URL) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | server | Contact email delivery |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_SOCIAL_*` | public | Optional footer details |

## Supabase setup checklist

1. **Auth → URL Configuration**: set *Site URL* to your production URL and add redirect URLs `https://<your-domain>/**` and `http://localhost:3000/**` (email confirmation and password-reset links return to `/auth/callback`).
2. **Auth → Password security**: enable *leaked password protection* (flagged by Supabase's advisor).
3. Copy the **service role key** into Vercel as `SUPABASE_SERVICE_ROLE_KEY` (never into client code).
4. Migrations in `supabase/migrations/` are already applied to the `YUGA` project.
5. The previous app's edge function `yuga-generate-design` can no longer move credits (by design) and can be deleted once you no longer need it.

## Development

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
npm run check                # typecheck + lint + tests + production build
```

## Deployment

Pushes to `main` on `Hari-maker-del/YUGA` deploy to the Vercel project **yuga**. Add the environment variables above in Vercel → Settings → Environment Variables, then redeploy.

## Content honesty

- Showcase "Concept" projects are studio explorations, never presented as AI output or client work.
- Paid plans show no invented prices and cannot be purchased until payments are integrated with verified webhooks.
- Architecture concepts carry a clear not-for-construction notice; Digital plans are labelled as starting points.
