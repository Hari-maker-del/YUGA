# YUGA — The Universe of Design

An immersive, cinematic website for **YUGA**, a premium digital creative agency. Built with Next.js (App Router), React Three Fiber and a custom shader-driven 3D universe.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 5.9 |
| Styling | Tailwind CSS 4 (CSS-first design tokens in `src/styles/globals.css`) |
| 3D | Three.js r187, React Three Fiber 9, Drei 10, custom GLSL |
| Motion | GSAP 3 + ScrollTrigger (scroll-driven camera, timelines), Framer Motion (UI reveals, transitions), Lenis (smooth scroll) |
| Forms | React Hook Form + Zod 4 (one schema shared by client and server) |
| Icons | Lucide React |
| Tests | Vitest |
| Deploy | Vercel |

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in what you need
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript rules) |
| `npm test` | Unit tests (contact validation, spam guards, delivery, rate limiting) |
| `npm run check` | All of the above, then a production build |

## Environment variables

All are optional for local development. See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (no trailing slash). Drives canonical URLs, sitemap, robots and Open Graph. On Vercel it falls back to the production domain automatically. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public email shown in the footer/contact page. Hidden when unset. |
| `NEXT_PUBLIC_SOCIAL_INSTAGRAM` / `_LINKEDIN` / `_BEHANCE` / `_DRIBBBLE` | Social profile URLs. Only the ones you set are shown. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | **Email delivery** of enquiries via [Resend](https://resend.com). `CONTACT_FROM_EMAIL` must use a domain verified in Resend. `CONTACT_TO_EMAIL` may be a comma-separated list. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | **Database storage** of enquiries in Supabase (server-side only — never exposed to the browser). |

### Contact form delivery

`POST /api/contact` validates with Zod, then delivers through **every configured channel** (email and/or database). It returns success only if at least one channel accepted the enquiry. With no channel configured it returns `503 not_configured` and the form tells the visitor the message was **not** sent — it never fakes success.

Spam protection: a hidden honeypot field, a minimum fill-time check, and a per-IP rate limit (5 per 10 minutes, in-memory per instance — add a shared store such as Upstash/Vercel KV if you need a strict global limit).

Supabase table (if you use Option B):

```sql
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  company text,
  project_type text not null,
  budget text not null,
  description text not null,
  contact_method text not null,
  phone text
);
alter table public.enquiries enable row level security;
-- No public policies: only the service role (server) can insert/read.
```

Budget ranges and project types are defined in `src/lib/contact-schema.ts`; edit them there (currency included).

## Project structure

```
src/
  app/                 Routes: /, /services, /work, /work/[slug], /about, /contact,
                       /privacy, /terms, /api/contact, sitemap, robots, OG image
  components/
    navigation/        Floating glass navbar + mobile menu
    hero/              Pinned, scroll-driven home hero + brand introduction
    universe/          SceneMount (lazy WebGL + fallback), CSS celestial fallback
    services/          Interactive service universe, service sections, glyphs
    portfolio/         Project cards, filterable grid, code-rendered previews
    home/              Process, Why YUGA, Final CTA
    contact/           Contact form
    layout/            Smooth scroll, custom cursor, loader, back-to-top
    footer/            Footer
    ui/                Buttons (magnetic), reveals, labels, page hero, legal layout
  scenes/              All 3D: UniverseScene, ServiceUniverseScene, CentralPlanet,
                       OrbitSystem, ParticleField, CameraController, Lighting, shaders
  config/              Site metadata, services, projects, process/pillars copy,
                       team, 3D scene quality tiers + camera path
  hooks/               Quality tier detection, reduced motion, scene activity
  lib/                 SEO helpers, motion presets, contact schema/handler/delivery
  styles/              Design tokens + base styles
  types/               Shared types
tests/                 Vitest unit tests
```

## The 3D universe

- **Central planet** — custom GLSL: 5-octave value-noise bands with gold veining, wrapped diffuse lighting, specular and Fresnel rim; an additive back-face atmosphere shader; a banded ring shader.
- **Service planets** — six bodies with distinct procedural surfaces (banded, faceted, wire, glass, cratered, smooth), generated as 256×128 canvas textures so nothing is downloaded. Physical materials reflect procedural Drei light-formers (no HDR download).
- **Stars & dust** — one draw call each; custom point shader with twinkle and warm/cool tint.
- **Camera** — keyframed path driven by GSAP ScrollTrigger progress, smootherstep-interpolated, with damped pointer parallax; pulls back automatically on portrait/narrow viewports.
- **Interaction** — hovering a planet slows the whole system and highlights its orbit; clicking selects it and opens the editorial panel. A keyboard-accessible tab list mirrors the same selection.

### Performance

- WebGL bundles are code-split and loaded client-side only (`next/dynamic`, `ssr: false`); the services scene mounts only when near the viewport.
- **Quality tiers** (`src/config/scene.ts`): `high` / `medium` / `low` by cores, memory, pointer type and width; `static` (CSS-only universe) when WebGL is missing or Save-Data is on.
- Rendering **stops** (`frameloop="never"`) when a scene is off-screen or the tab is hidden; reduced-motion renders on demand only.
- Adaptive resolution via Drei `PerformanceMonitor` (drops DPR under load).
- Manually created geometries and textures are disposed on unmount; R3F disposes JSX-declared resources.
- No raster images ship at all: portfolio previews are code-rendered compositions. When you add real screenshots, use `next/image` (AVIF/WebP is enabled in `next.config.ts`).

### Accessibility

Semantic landmarks, skip link, visible gold focus rings, labelled controls, ARIA tabs for the service universe, live regions for filters and form status, `prefers-reduced-motion` respected everywhere (motion, Lenis, 3D, loader). The custom cursor never hides the native one. The intro loader is skippable (click / any key) and shown once per session.

## Content honesty

- Portfolio entries in `src/config/projects.ts` are **concept demonstrations** (`isConcept: true`) and are labelled "Concept" wherever they appear. Replace or add real client work with `isConcept: false` and real outcomes only.
- No testimonials, client logos, social profiles, email addresses or domains are invented — they come from env vars or config.
- The team section reads from `src/config/team.ts` (empty by default).
- Privacy Policy and Terms are templates reflecting how this site behaves; have them reviewed for your jurisdiction.

## Deployment (Vercel)

1. Import the repository in Vercel (framework preset: Next.js; no extra build settings needed).
2. Add environment variables (at minimum `NEXT_PUBLIC_SITE_URL` and one contact delivery channel).
3. Deploy. `npm run check` locally mirrors what CI should run.
