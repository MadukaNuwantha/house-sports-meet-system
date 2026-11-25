# House Sports System

The sports meet system for **a single house**: students, entries, results, schedule, officials and history for one house. Built from the whole-school Sports Meet System blueprint, with no school admins.

## Structure (Turborepo + pnpm)

```
apps/
  web/        Next.js frontend (React, TypeScript, Tailwind)
  api/        Node.js / NestJS backend  (coming in the backend phase)
packages/
  shared/     Types and rules shared by web + api (houses, grades, age groups, roles)
```

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:3001
```

Other commands: `pnpm build`, `pnpm lint`, `pnpm typecheck`.

## Roles

| Role | Can do |
|---|---|
| **House in-charge** | Everything: schedule, events, results, users, settings (house name, crest, colours) |
| **House teacher** | Students, entries, results; approve captains' entries |
| **Student captain** | Add students picked at selections and enter them (needs approval) |

Everyone signs in with **Google**. Only people the in-charge adds can sign in.

## Current status: UI only

- All data is demo data (`apps/web/src/lib/mock-data.ts`), for **Oswald House** (orange). Rename it in **Settings → House profile**.
- Other houses only appear in results and standings.
- Changes are saved in your browser only. Reset them in **Settings → Demo data**.
- Switch demo users from the user menu (top right).
