# House Sports System (Oswald House)

Sports meet system for **one house** (Oswald, orange). A teacher-built replacement for printed sheets and handwritten record books: students, entries, results, schedule, officials, history, and photo digitizing of old books. The earlier whole-school version ("Sports Meet System") is on hold and is not part of this repo.

## Status (25 Nov 2026)
- **UI is finished** and runs on demo data in the browser (`apps/web/src/lib/mock-data.ts`, state in `localStorage` key `hss-demo-state-v2`).
- **Backend: B0 Foundation is built** (branch `b0-foundation`): `apps/api` (NestJS, `/health`), `packages/db` (Drizzle schema, migrations, seed), Zod schemas in `packages/shared`, Docker Postgres, CI. **B1 Sign-in and users** is on branch `b1-sign-in` (Google sign-in, invite list, sessions, Users page). **Next: B2 House setup.** The full plan is in `docs/backend-plan.md`.
- Replace demo data with the API **page by page**; the UI must look identical. Keep a `NEXT_PUBLIC_DEMO=1` switch until the last page is migrated.

## Read first
- `docs/backend-plan.md`: backend, database, hosting, open decisions.
- `apps/web/PRODUCT.md`: users, purpose, constraints.
- `apps/web/DESIGN.md` (+ `apps/web/.impeccable/design.json`): the design system ("The Orange Pavilion").
- `apps/web/AGENTS.md`: **Next.js 16 differs from older versions.** Read the docs bundled in `apps/web/node_modules/next/dist/docs/` before writing Next code (e.g. `middleware` is now `proxy`; Cache Components is on, so no `new Date()` in client components during prerender; use `lib/use-now.ts`).

## Structure
```
apps/web        Next.js 16 frontend (React, TypeScript, Tailwind v4)
apps/api        NestJS API (port 3002). Bundled with tsup to ESM
packages/shared types, rules and Zod schemas shared by web + api
packages/db     Drizzle schema (src/schema), SQL migrations (migrations/), seed (src/seed-data.ts)
docs/           plans
```
Packages are named `@hss/*`. Run with pnpm + Turborepo: `pnpm install`, `pnpm dev` (web on port 3001), `pnpm build`, `pnpm lint`, `pnpm typecheck`.

## Decisions already made
- Stack: Turborepo monorepo, Next.js web, **Node.js + NestJS** API, **PostgreSQL + Drizzle**, Zod shared validation.
- Sign-in: **Google only**, invite-only (the in-charge adds a Gmail; anyone else gets "No access"). Sessions are httpOnly cookies. Web and API must look like **one origin** to the browser (Next.js rewrite of `/api/*`), because Safari blocks third-party cookies.
- Roles: **house in-charge** (everything), **house teacher** (students, entries, results, approvals), **student captain** (enters selected students; entries need approval). No school-wide admin.
- Houses: Leslie, Oswald (ours), Nicholas. Rival houses appear only in results/standings, with no students.
- Grades: 3 to 13 including **Post O-Level** between 11 and 12. Age groups: U11 (3,4), U12 (5,6), U13 (7), U14 (8), U15 (9), U16 (10), U18 (11, Post O-Level), U20 (12, 13). Age-group mapping is per year.
- Standings are **computed** from results, never stored.
- Hosting recommendation: Railway (web + API), Neon (database), Cloudflare R2 (files + backups), about $5 to $10/month. See the plan.
- Photo reading: Claude API from the server only; a person confirms every extracted row.

## Still open (ask before assuming)
Points scheme and tie rule; what the public landing page may show (captains are minors); hosting choice and domain; real school name and crest; photo retention; (branch strategy is decided: one branch per phase, `b0-foundation`, `b1-sign-in`, ..., merged into `main` by pull request.)

## Backend commands
`cp .env.example .env`, then `pnpm db:up` (needs Docker), `pnpm db:migrate`, `pnpm db:seed:demo` (demo data) or `pnpm db:seed` (first-run only), `pnpm dev` (web + api). `pnpm test` runs all tests; the db tests use an in-memory Postgres (PGlite), so they need no Docker. After editing `packages/db/src/schema`, run `pnpm db:generate` and commit the new migration; never edit a migration that has shipped. Health check: `GET http://localhost:3002/health`.

## Real mode vs demo mode (web)
Demo mode (default) runs on browser-only demo data with a pretend sign-in. For real mode put `NEXT_PUBLIC_DEMO=0` in the root `.env` and restart `pnpm dev`; the web app (`next.config.ts`) reads that same root `.env`. No Docker? `pnpm db:local` runs a real Postgres in one command (set `DB_POOL_MAX=1`), then `pnpm db:seed:demo`. No Google client yet? Set `AUTH_DEV_LOGIN=1` and `NEXT_PUBLIC_DEV_LOGIN=1` for a dev sign-in box (invited emails only; the API refuses it in production). Only the Users, login, no-access and profile pages use the API so far; the other pages still use demo data.

## Gotchas
- Google's ID-token sign-in only works through Google's own rendered button, so the real login page shows Google's button, not our styled one.
- API: esbuild does not emit decorator metadata, so every injected class needs an explicit `@Inject(Token)`. `@hss/*` packages ship TypeScript source, so the API bundles them (`noExternal` in `apps/api/tsup.config.ts`).
- The dev server sometimes serves **stale CSS** after a build or big change: delete `apps/web/.next` and restart (`pnpm dev`).
- Demo dates are in Nov 2026, so the finals countdown now reads zero; they live in `mock-data.ts`.
- `.claude/launch.json` uses a Mac shell; on Windows just run `pnpm dev` in `apps/web`.
- Design skill: **Impeccable** (`/impeccable ...`). Its skill files are committed under `.claude/skills/impeccable`, but its Mac program is not. On a new machine run `npx impeccable install` (this also restores the design-check hooks, which live in the git-ignored `.claude/settings.local.json`).
- Design rules to respect: Pavilion Orange is the only accent; no small label above headings; no gradient text outside the landing hero; shadows stay soft (`shadow-card`); every text color keeps at least 4.5:1 contrast.
