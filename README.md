# Clinician Compass

A subscription career coach for dentists, from pre-dental to retirement.

- **Plans:** Student (pre-dental and dental) $10/month or $100/year, Dentist $19/month or $190/year.
- **Stack:** Next.js 16 (App Router), Tailwind, Supabase (auth + Postgres), Stripe Billing.

## What's here

| Area | Path |
| --- | --- |
| Landing and pricing | `src/app/page.tsx`, `src/app/pricing` |
| Career tools (one per stage) | `src/app/tools/*`, logic in `src/lib/calc` |
| Magic-link sign in | `src/app/login`, `src/app/auth/callback`, `src/proxy.ts` |
| Subscriptions | `src/app/signup`, `src/app/api/checkout`, `src/app/api/portal`, `src/app/api/stripe/webhook` |
| Offer checker ("Should I take this job?") | `src/app/tools/offer-check`, logic in `src/lib/calc/offerCheck.ts` |
| CE tracker (photo to PDF certificates, renewal progress) | `src/app/tools/ce`, logic in `src/lib/ce` |
| Career Profile and roadmap | `src/app/profile`, `src/app/roadmap`, logic in `src/lib/roadmap.ts` |
| AI career coach | `src/app/coach`, `src/app/api/coach`, guides and prompt in `src/lib/coach` |
| Plan access rules | `src/lib/entitlements.ts`, enforced in `src/proxy.ts` |
| Database schema | `supabase/migrations/` (run in order) |

## Setup

1. `npm install`
2. Create a Supabase project, run each file in `supabase/migrations` in order in its SQL editor (0004 also creates the private `ce-certificates` storage bucket), and add your site URL under Auth > URL configuration.
3. In Stripe, create two products (Student, Dentist), each with a monthly and an annual price. Turn on the Customer Portal.
4. Add a Stripe webhook to `https://<your-site>/api/stripe/webhook` for `customer.subscription.created`, `.updated` and `.deleted`.
5. Optional, for the AI coach (paused for now): create an Anthropic API key at console.anthropic.com, set `ANTHROPIC_API_KEY`, and set `COACH_ENABLED=true`.
6. Copy `.env.example` to `.env.local` and fill in the keys and price IDs.
7. `npm run dev`

## Deploy

Import the repo into Vercel, add the same environment variables, and set `NEXT_PUBLIC_SITE_URL` to the production URL.

## Not yet built

- Licensing: school stats come from Booster Prep pages that report ADEA data; consider licensing ADEA data before a paid launch
