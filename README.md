# Awesoon website

The public site at https://awesoontechnologies.com in English, French and Spanish: services, support, insights, tools, games pages, legal pages, the lead form and the Ownvane and TapBody waitlists.

**Stack:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS 4, next-intl, Postgres on Supabase (Drizzle), Resend, GA4 and Google Ads behind cookie consent, hosted on Vercel.

The live routes are under `app/`. There is no second app tree.

---

## 1. Local development

```bash
cd ~/code/awesoon-website
npm ci
npm run dev
```

Open http://localhost:3000; the proxy (`proxy.ts`) redirects `/` to `/en`. Pages build and render without any environment variables. The lead form, the waitlists and the ingest jobs need the variables below.

## 2. Checks

| Command | What it checks |
|---|---|
| `npm run lint` | ESLint over the source. Built game bundles under `public/` are ignored. |
| `npm run typecheck` | Generates route types, then runs `tsc --noEmit`. Works on a clean clone. |
| `npx tsx --test scripts/tests/*.test.ts` | Unit tests. Every external call is faked; no test reaches Resend, Supabase or Google. |
| `npm run build` | Production build. |

## 3. Environment variables

Values live in `.env.local` (never committed) and in the Vercel project. Names only here.

| Variable | Used for |
|---|---|
| `DATABASE_URL` (or `POSTGRES_URL`) | Postgres connection for leads and ingest data (Supabase transaction pooler). |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Waitlist functions, called from the server only. |
| `RESEND_API_KEY` | Waitlist confirmation and notice emails. |
| `OWNVANE_WAITLIST_ENABLED`, `OWNVANE_WAITLIST_FROM`, `OWNVANE_WAITLIST_NOTIFY_TO`, `TAPBODY_WAITLIST_FROM`, `TAPBODY_WAITLIST_NOTIFY_TO` | Waitlist switches and addresses. Code defaults apply when unset. |
| `CRON_SECRET` | Guards the `/api/cron/*` routes that Vercel Cron calls. |
| `LEAD_IP_SALT` | Salt for the hashed IP stored with a lead. |
| `NEXT_PUBLIC_SITE_URL` | Canonical site address, used in links and emails. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GADS_ID`, `NEXT_PUBLIC_GADS_CONVERSION_FORM_SUBMIT`, `NEXT_PUBLIC_GADS_CONVERSION_EMAIL_CLICK` | Analytics and ads tags. They load only after the visitor accepts analytics cookies. |
| `LEADS_SHEET_MIRROR`, `GOOGLE_SHEETS_*` | Retired Google Sheet copy of each lead. Off unless `LEADS_SHEET_MIRROR=true`; it is not set in production. |

## 4. Where leads go

1. The contact form (`src/components/forms/MultiStepForm.tsx`) posts to `app/api/submit-lead/route.ts`.
2. The route validates the lead and inserts one row into the Supabase Postgres table `public.leads` (`src/lib/leads.ts`, schema in `src/lib/ingest/db/schema.ts`, migration in `drizzle/0001_leads.sql`).
3. `public.leads` is the only store. The Google Sheet stopped receiving rows on 2026-11-12 and is not read by anything.

To look at leads, query `public.leads` in the Supabase dashboard (SQL editor).

## 5. Database

| What | Schema | Migrations |
|---|---|---|
| Leads and ingest data | `public` | `drizzle/` (`npm run db:generate`, `npm run db:migrate`) |
| TapBody waitlist | `tapbody` | `supabase/migrations/20261117000000_*`, `20261118000000_*` |
| Ownvane waitlist | `ownvane` | `supabase/migrations/20261119000000_*` |

The waitlist schemas are not exposed through the Supabase REST API; the site reaches them only through `security definer` functions granted to `service_role`. The Supabase migrations were applied by hand and are not recorded in `supabase_migrations.schema_migrations`, so never run `supabase db push` against production with them.

## 6. Scheduled jobs

`vercel.json` registers four Vercel Cron jobs that refresh the tools and procurement data (`app/api/cron/ingest/[group]`). Each run is logged in `public.ingest_runs`.

## 7. Deploying

Vercel never builds this repo (git deploys are off in `vercel.json`). The Mac builds and Vercel only hosts.

- The deploy checkout is `~/code/awesoon-website`. Its `.env.local` holds this repo's own `VERCEL_TOKEN` and the build secrets. It must not live in an iCloud folder such as `~/Desktop` or `~/Documents`.
- `npm run deploy:prod` builds `origin/main` in a throwaway worktree inside a Linux container, checks the new build, makes it live, and puts the previous build back if the new one answers with a server error. `npm run deploy:preview` builds the current commit as a preview.
- The script is `scripts/vercel-deploy.sh`.

After a deploy, check `/en`, `/fr`, `/es`, the contact form, the cookie banner on a first visit, and one game play page.

## 8. Security headers

`next.config.ts` sends a Content Security Policy with every response, plus HSTS (Vercel), `nosniff`, frame and referrer policies. The policy allows this site, Google tag hosts (GA4 and Google Ads) and nothing else. The game builds and the TapBody demo get their own policies (WebAssembly for the games; jsDelivr and Google Fonts for the demo). Adding a new third-party script, font, image host or embed means adding its host to the policy in `next.config.ts`, or the browser blocks it.

## 9. Translations

Every user-facing string comes from next-intl. Copy lives in `messages/en.json`, `fr.json` and `es.json` (plus the small files in `messages/procurement/` and `messages/errors/`). Change all three locales in the same commit. Data files with visible text (`src/data/`) carry `fr` and `es` translations.

## 10. Project structure

```
app/                  Live App Router tree
  [locale]/           Every page, per locale (en, fr, es)
  api/                submit-lead, waitlists, cron ingest
  error.tsx, global-error.tsx, [locale]/error.tsx   Error pages with an email fallback
messages/             Translations
src/components/       UI, layout, sections, forms
src/config/           site.ts (nav, contact, slugs), theme.ts (design tokens)
src/data/             Solutions, insights, support content
src/lib/              Leads, waitlists, consent, analytics, ingest
drizzle/              Postgres migrations for public
supabase/migrations/  Waitlist schemas
scripts/              Deploy, ingest, tests
proxy.ts              Locale routing
next.config.ts        Redirects, rewrites, security headers
```
