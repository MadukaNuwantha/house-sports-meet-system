# House Sports System: Backend, Database and Hosting Plan

**For:** the Oswald House sports meet system (a single house; the whole-school Sports Meet System is on hold).
**Written:** 25 Nov 2026. **Status:** UI is finished with demo data in `apps/web/src/lib/mock-data.ts`. This plan moves it to a real backend, database and hosting.

Order of this document, as requested: **1. Backend → 2. Database → 3. Hosting.**

---

## 0. What is already decided, and what is still open

**Decided (kept as is):**
- Monorepo with Turborepo + pnpm: `apps/web` (Next.js 16), `apps/api` (Node.js + NestJS), `packages/shared`, `packages/db`.
- PostgreSQL with Drizzle ORM and versioned migrations.
- Invite-only **Google sign-in** with personal Gmail addresses. The in-charge adds people; anyone else sees "No access".
- Three roles: **house in-charge**, **house teacher**, **student captain** (entries need approval).
- Claude API reads photos of the handwritten record books, and a person confirms every row.

**Open, and needed before go-live** (nothing in the build is blocked by these):

| # | Decision | Who | Needed by |
|---|---|---|---|
| 1 | **Points scheme** (places → points, relay multiplier, tie rule) | School / in-charge | Phase B4 |
| 2 | **What the public landing page may show.** It currently shows officials' names, and captains are minors. Options: names of teachers only, first names only, or everything. | In-charge / school | Before deploy |
| 3 | **Hosting choice** (section 3) and a **domain** | You | Before deploy |
| 4 | **Real school name and crest** | In-charge | Before deploy |
| 5 | **Photo retention:** keep source photos of record books forever, or delete after confirmation | In-charge | Phase B7 |
| 6 | **Branch strategy.** UI work was done on `main`. For backend work, use short branches + pull requests, or stay on `main`? | You | Start of B0 |
| 7 | **Other houses:** only Oswald for now. If another house wants it later, the simplest route is a **separate deployment per house** (own database), not multi-tenancy. | You | Later |

---

## 1. Backend plan

### 1.1 Shape of the system

```
 Browser (phone / laptop)
        │  one origin only: https://<your-domain>
        ▼
 ┌─────────────────────────┐   /api/*  (Next.js rewrite)   ┌──────────────────────────┐
 │ apps/web  (Next.js 16)  │ ────────────────────────────► │ apps/api  (NestJS)       │
 │ pages, landing, login   │                               │ REST + OpenAPI, guards   │
 └─────────────────────────┘                               └──┬───────────┬───────────┘
                                                              │           │
                                       PostgreSQL (Drizzle) ◄─┘           ├─► Object storage (crest, record-book photos, PDFs)
                                                                          └─► Claude API (photo reading, server-side only)
```

### 1.2 Stack

| Part | Choice | Notes |
|---|---|---|
| API framework | **NestJS** (TypeScript) | Modules, guards and pipes keep it consistent for whoever maintains it later |
| Validation | **Zod** schemas in `packages/shared` | Same rules in the browser and on the server; API types come from them |
| API style | REST under `/api/v1`, **OpenAPI** generated | Lets a future mobile app or big-screen display reuse it |
| Database access | **Drizzle ORM** in `packages/db` | Schema + migrations in Git |
| Sessions | Server-side session in the database, **httpOnly cookie** | Revocable the moment the in-charge removes someone |
| Files | S3-compatible storage with **presigned uploads** | Photos go browser → storage, never through the API |
| PDF | **pdfmake** or `@react-pdf/renderer` (server-side) | Avoids a headless browser, which is heavy on small hosts |
| Excel/CSV import | `exceljs` or `xlsx` | Preview-then-confirm, same as the UI |
| Tests | Vitest (unit), Supertest (API), Playwright (a few end-to-end flows) | |
| Errors/logging | One error format; structured logs (pino) | |

**Why an always-on Node service, not serverless.** An earlier idea was running the API as Vercel serverless functions. Two features now argue against it: **digitize** makes a long vision call per photo, and **PDF generation** is slow and memory-hungry. A small always-on service handles both without timeout tricks.

### 1.3 Sign-in and sessions (the part that most often goes wrong)

1. The browser gets a Google ID token (Google Identity Services button).
2. `POST /api/v1/auth/google` verifies the token (`google-auth-library`), reads the email.
3. The API looks the email up in `users`. **Not found or disabled → 403 "No access"** (the existing No-access page). Found → mark `active`, set `last_sign_in_at`, create a session.
4. A session cookie is set: `HttpOnly; Secure; SameSite=Lax`. State-changing requests also check the `Origin` header (CSRF).
5. `GET /api/v1/me` returns the user, role and position; the web app uses it to show the right menu.

**Safari trap, and the fix.** You test in Safari, which blocks cookies set by a different site. If the web app is at `something.vercel.app` and the API at `something.onrender.com`, the session cookie counts as third-party and **sign-in silently fails**. Two safe fixes; use the first:
- **Same origin through a Next.js rewrite:** the browser only ever talks to the web app's domain; `next.config` forwards `/api/*` to the API (see `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/rewrites.md`). Route protection for pages belongs in `proxy.ts` (Next 16 renamed `middleware` to `proxy`; read `03-file-conventions/proxy.md` before writing it).
- Or one custom domain with `app.` and `api.` subdomains (same site).

**Google setup to check before launch:** create an OAuth client in Google Cloud Console, add the authorized origins and redirect URIs, and confirm the consent screen's publishing status works for people outside your own Google account. Requesting only basic profile/email scopes should not need Google's review, but confirm this in the console rather than assuming.

### 1.4 Who can do what

| Action | In-charge | Teacher | Captain | Public |
|---|:-:|:-:|:-:|:-:|
| View dashboard, schedule, events, standings, students, history | ✔ | ✔ | ✔ | landing page only |
| Add / edit students | ✔ | ✔ | ✔ (add selected students) | |
| Choose entries | ✔ (auto-approved) | ✔ (auto-approved) | submits → needs approval | |
| Approve / reject captains' entries | ✔ | ✔ | | |
| Record results | ✔ | ✔ | | |
| Create / edit events and schedule | ✔ | | | |
| Print / download competitor lists | ✔ | ✔ | ✔ | |
| Digitize old records | ✔ | ✔ | | |
| Manage house officials | ✔ | | | |
| Manage users (add, change role, remove) | ✔ | | | |
| Settings (house profile, points, age groups) | ✔ | | | |

Enforced in one place (a `PoliciesGuard` + permission map), and covered by tests: one test per row above.

### 1.5 Modules and endpoints

| Module | Main endpoints | UI pages it serves |
|---|---|---|
| `auth` | `POST /auth/google`, `POST /auth/logout`, `GET /me` | Login, No access, profile |
| `users` | `GET/POST /users`, `PATCH/DELETE /users/:id` | Users |
| `house` | `GET/PUT /house/profile`, `POST /uploads/presign` | Settings → House profile, landing page, top bar |
| `settings` | `GET/PUT /settings/points`, `/age-groups`, `/house-roles` | Settings |
| `years` | `GET/POST /years`, `POST /years/:y/promote` | Year switcher, end-of-year promotion |
| `students` | `GET/POST /students`, `PATCH /students/:id`, `POST /students/import` (preview + commit) | Students, student profile |
| `events` | `GET/POST /events`, `PATCH/DELETE /events/:name` | Events |
| `schedule` | `GET/POST /schedule`, `PATCH/DELETE /schedule/:id`, `GET /schedule/:day/competitors` (+ `.pdf`) | Schedule, print/PDF |
| `entries` | `GET /entries`, `PUT /entries/:event`, `POST /entries/submit`, `POST /entries/:id/approve\|reject` | Entries, captain banner, approvals |
| `results` | `GET /results`, `PUT /results/:event` | Results |
| `standings` | `GET /standings?year=` | Dashboard, standings, landing page |
| `history` | `GET /history`, `GET /history/:year`, `GET/PUT /officials?year=`, `GET/POST /records` | Year archive, officials, records |
| `digitize` | `POST /documents`, `GET /documents/:id`, `PATCH /documents/:id/rows/:row`, `POST /documents/:id/confirm` | Digitize |
| `public` | `GET /public/landing` | Landing page (no sign-in) |
| `audit` | `GET /audit` | (in-charge only, later) |

### 1.6 Logic that needs care

- **Standings are computed, never typed in.** Points come from results × the points scheme (relays × multiplier), through a database view (section 2.5). **Tie rule is undecided** (open decision 1); the schema allows adding it without breaking history.
- **Entries.** A student can only enter events matching their gender and grade→age group for that year; the server checks this, not just the UI. Relay = a team of four slots. Captain entries go draft → submitted → approved/rejected; only approved entries count in printouts and standings.
- **Promotion.** At year end, copy each active student to the next grade for the new year (Grade 11 → Post O-Level → Grade 12 → 13 → leaves). Grades are an ordered list, not numbers. Never overwrite last year's rows.
- **Age groups and grades are per year.** If the school changes the mapping, past years keep theirs (section 2.2).
- **Printouts.** One data endpoint feeds both the on-screen sheet and the PDF, so they cannot disagree.
- **Digitize pipeline** (below).
- **Audit log.** Every create/update/delete by a person writes who, what, before/after.

### 1.7 Digitizing record books with Claude

1. Browser uploads the photo straight to storage (presigned URL); API creates a `source_documents` row.
2. API sends the image to the Claude API **from the server only** (the key never reaches the browser), asking for structured JSON: event, age group, gender, and rows of place, name, house, time/distance. Use structured outputs (`output_config.format`) so the reply always matches the schema, and check `stop_reason` (including `refusal`) before reading content.
3. Match each extracted name against `students` with PostgreSQL trigram similarity (`pg_trgm`); store the best match and a confidence.
4. Rows land in `extracted_rows` as `pending`; the existing review screen shows photo and form side by side, uncertain rows highlighted.
5. **Nothing is saved to real tables until a person confirms.** Confirming writes events/results/officials for that year and links the source photo.

**Model and cost.** Use `claude-opus-5-5` to start; it is the most accurate on handwriting and current list pricing is $4 / $20 per million input / output tokens. A rough estimate is **2–10 US cents per page** depending on the effort setting and how much the model reasons (my estimate, not a quote). Before relying on it, measure real pages with the token-counting endpoint and the `usage` field. `claude-sonnet-5-5` ($2 / $10) is a cheaper option to test later against a sample of pages you have already confirmed by hand. Keep the key in a server secret, set a monthly spending limit in the Claude console, and rate-limit the upload endpoint.

### 1.8 Cross-cutting

- **Config:** one `.env` schema validated at startup (database URL, Google client ID/secret, session secret, storage keys, Claude key). Secrets only in the host's secret store, never in Git.
- **Validation and errors:** all input through Zod; one JSON error shape with a code the UI can show.
- **Observability:** structured logs, a `/health` endpoint, an error tracker (free tier), uptime pings.
- **CI (GitHub Actions):** typecheck, lint, unit + API tests against a throwaway Postgres, build. Deploy on merge.
- **Safety:** rate limits on sign-in and upload, CORS closed (same origin), security headers, file type/size limits on uploads (crest ≤ 1 MB, photos ≤ 10 MB).
- **Seed:** a script that fills the database from `mock-data.ts` so the screens look identical on day one; separate from the real first-run setup (one in-charge row, the three houses, grades, age groups).

### 1.9 Build phases

Move one slice at a time. **The UI stays pixel-identical; only its data source changes.** In `apps/web`, add a typed API client + TanStack Query and swap the mock store page by page, keeping a `NEXT_PUBLIC_DEMO=1` switch until the last page is migrated, then delete the mock store.

| Phase | What | UI pages | Done when |
|---|---|---|---|
| **B0 Foundation** | Scaffold `apps/api` and `packages/db`; Drizzle schema + first migration; Zod schemas in `packages/shared`; local Postgres (Docker); `/health`; CI; seed script | none yet | `pnpm dev` runs web + api + database; CI is green; seed reproduces the demo data |
| **B1 Sign-in and users** | Google sign-in, allowlist, sessions, roles guard, Users CRUD, `/me`, same-origin rewrite | Login, No access, Users, profile | Only an added Gmail can sign in (checked in Safari); removing a user ends their session; every permission-table row has a test |
| **B2 House setup** | House profile + crest upload (presigned), brand colour, years, grades, age groups, points scheme, house roles | Settings, landing hero, top bar | Renaming the house or uploading a crest changes landing, login and top bar for everyone |
| **B3 Students** | CRUD, filters, student-year grades, promotion, Excel/CSV import with preview | Students, student profile | Import of a real sheet reports bad rows; promotion makes next year's grades without touching last year's |
| **B4 Events and schedule** | Event definitions + categories, meet (date, venue, status), schedule, printable competitor list data | Events, Schedule, Meet overview | Creating "100m" for chosen age groups/genders produces exactly those categories; schedule shows on the landing page |
| **B5 Entries, results, standings** | Entries with captain approval, results, points scheme applied, standings view, "Needs you" counts | Entries, Results, Standings, Dashboard | A full demo meet can be run end to end; standings match a hand calculation |
| **B6 Print and PDF** | Server-side PDF of the competitor list; print stylesheet kept | Schedule → Print / Download PDF | The PDF opens correctly on an iPhone and prints black-and-white readably |
| **B7 History** | Officials per year, year summaries, records, student history across years | Year archive, officials, records | Switching the year shows that year's officials and results; summary-only years still show standings |
| **B8 Digitize** | Upload, Claude extraction, matching, review, confirm | Digitize | A photo of a real results page becomes confirmed results after review; nothing is saved before confirmation |
| **B9 Hardening and launch** | Audit log view, backups + test restore, rate limits, monitoring, accessibility pass, privacy decision applied to `/public/landing`, load/e2e smoke tests, deploy | all | Backup restored into a fresh database successfully; checklist in 3.7 complete |

---

## 2. Database plan

### 2.1 Principles

1. **Everything that changes yearly is keyed by academic year** (student grade, house officials, meets, age-group mapping). Starting a new year adds rows; it never overwrites.
2. **One house per deployment.** `house_profile` has a single row. The `houses` table holds all three school houses because results and standings involve rival houses, but students, entries and users belong to ours only.
3. **Rival houses have no students in the system.** Their results store house + place only.
4. **Standings are computed** from results through a view, not stored.
5. **Soft states over deletes** where history matters (users disabled, students inactive).
6. Plain, small data: thousands of rows in total. PostgreSQL on its smallest plan is plenty.

### 2.2 Tables

**House and settings**

| Table | Key columns |
|---|---|
| `house_profile` (one row) | house_name, school_name, logo_key, brand (json: base/light/dark colours), updated_at |
| `houses` | id (slug), name, colour, **is_ours** (exactly one true) |
| `settings` | key, value (json). E.g. `relay_multiplier` |
| `points_rules` | place (PK), points |
| `academic_years` | year (PK), **is_current** (exactly one true) |
| `grades` | code (PK: `3`…`11`, `PO`, `12`, `13`), label, sort_order (Post O-Level sits between 11 and 12) |
| `age_groups` | code (PK: `U11`…`U20`), label, sort_order |
| `age_group_grades` | **year**, grade_code, age_group_code. PK (year, grade_code). Copied forward each year, so changing it never rewrites history |
| `house_role_types` | key, label, kind (staff / student) |

**People**

| Table | Key columns |
|---|---|
| `students` | id, admission_no (unique), full_name, gender, date_of_birth (optional), active |
| `student_years` | student_id, year, grade_code. PK (student_id, year) |
| `users` | id, email (unique, case-insensitive), name, role (in-charge / teacher / captain), position (captains), status (invited / active / disabled), last_sign_in_at, added_by, student_id (captains) |
| `sessions` | id, user_id, token_hash, expires_at, created_at |
| `house_officials` | year, role_key, display_name, user_id?, student_id?. PK (year, role_key) |

**Meet**

| Table | Key columns |
|---|---|
| `meets` | id, year (unique), date, venue, status (upcoming / live / completed) |
| `event_defs` | id, name (unique), type (track / field / relay) |
| `events` | id, meet_id, event_def_id, age_group_code, gender, status. Unique (meet, def, age group, gender): this is one "category" |
| `schedule_items` | id, meet_id, date, start_time, round (heats / semi / final), venue |
| `schedule_item_events` | schedule_item_id, event_id |
| `entries` | id, event_id, student_id, slot (relay order), **state** (draft / submitted / approved / rejected), submitted_by, submitted_at, decided_by, decided_at, reject_reason. Unique (event_id, student_id) |
| `results` | id, event_id, house_id, place, student_id (null for rival houses and relays), performance_text, performance_value. Unique (event_id, place) and (event_id, house_id) |

**History and records**

| Table | Key columns |
|---|---|
| `year_summaries` | year, house_id, points, position, source (digitized / manual). For years with totals but no event detail |
| `records` | id, event_def_id, age_group_code, gender, performance_text, performance_value, holder_name, student_id?, year |

**Digitizing and safety**

| Table | Key columns |
|---|---|
| `source_documents` | id, year, kind (results / house list / entry sheet), file_key, uploaded_by, status (uploaded / extracting / needs review / confirmed / failed), model, created_at |
| `extracted_rows` | id, document_id, raw (json), matched_student_id?, confidence, status (pending / confirmed / rejected), edited (json) |
| `audit_log` | id, at, user_id, action, entity, entity_id, before (json), after (json) |

### 2.3 Relationships

```mermaid
erDiagram
  ACADEMIC_YEARS ||--o{ STUDENT_YEARS : has
  ACADEMIC_YEARS ||--|| MEETS : holds
  ACADEMIC_YEARS ||--o{ HOUSE_OFFICIALS : has
  ACADEMIC_YEARS ||--o{ AGE_GROUP_GRADES : maps
  GRADES ||--o{ STUDENT_YEARS : "grade in year"
  STUDENTS ||--o{ STUDENT_YEARS : has
  STUDENTS ||--o{ ENTRIES : "is entered"
  STUDENTS ||--o{ USERS : "captain account"
  USERS ||--o{ ENTRIES : submits
  MEETS ||--o{ EVENTS : contains
  MEETS ||--o{ SCHEDULE_ITEMS : plans
  EVENT_DEFS ||--o{ EVENTS : "offered as"
  AGE_GROUPS ||--o{ EVENTS : "category"
  EVENTS ||--o{ ENTRIES : has
  EVENTS ||--o{ RESULTS : has
  EVENTS }o--o{ SCHEDULE_ITEMS : "scheduled in"
  HOUSES ||--o{ RESULTS : "placed by"
  HOUSES ||--o{ YEAR_SUMMARIES : "yearly total"
  SOURCE_DOCUMENTS ||--o{ EXTRACTED_ROWS : "read into"
  EVENT_DEFS ||--o{ RECORDS : "best of"
```

### 2.4 Rules the database should enforce

- Exactly one `houses.is_ours = true`; exactly one `academic_years.is_current = true` (partial unique indexes).
- `entries`: unique per (event, student). The service rejects a student whose gender or grade doesn't match the event's category for that year.
- `results`: one row per place and one per house in each event (so ties need a deliberate design; open decision 1).
- `student_years`: one grade per student per year.
- Emails stored case-insensitively; a removed person is `disabled`, not deleted, so "added by" and audit rows stay meaningful.
- Foreign keys everywhere; `ON DELETE RESTRICT` for history tables.
- Indexes: `students(full_name)` with a trigram index (name matching), `entries(event_id)`, `results(event_id)`, `events(meet_id)`, `schedule_items(meet_id, date)`, `audit_log(at)`.

### 2.5 Standings view (sketch)

```sql
CREATE VIEW v_standings AS
SELECT m.year,
       r.house_id,
       SUM(COALESCE(pr.points, 0) * CASE WHEN d.type = 'relay'
             THEN (SELECT (value)::int FROM settings WHERE key = 'relay_multiplier') ELSE 1 END) AS points,
       COUNT(*) FILTER (WHERE r.place = 1) AS gold,
       COUNT(*) FILTER (WHERE r.place = 2) AS silver,
       COUNT(*) FILTER (WHERE r.place = 3) AS bronze
FROM results r
JOIN events e      ON e.id = r.event_id
JOIN meets m       ON m.id = e.meet_id
JOIN event_defs d  ON d.id = e.event_def_id
LEFT JOIN points_rules pr ON pr.place = r.place
GROUP BY m.year, r.house_id;
```

Years that only have totals (`year_summaries`) are unioned in by the API, so history pages work for both.

### 2.6 Migrations, seed, backups

- **Migrations:** Drizzle, in Git, applied by CI/deploy; never edit a migration that has shipped.
- **Seed:** `pnpm db:seed` loads the demo data for development; production gets only the first-run setup (houses, grades, age groups, one in-charge).
- **Backups (this is the school's permanent record):**
  1. The provider's own point-in-time restore, as a first layer (restore window on the free plan is **unverified**; check before relying on it).
  2. **A nightly `pg_dump` pushed to object storage** (GitHub Actions cron or a small job), independent of the database provider; keep 30 daily + 12 monthly.
  3. **Test a restore into an empty database** before launch and after every major change. An untested backup isn't a backup.
- **Size:** a few thousand rows plus photos in object storage; the database will stay far below any plan's limit.

### 2.7 Privacy columns

`students` holds minors' names, admission numbers and (optionally) birth dates. Keep the birth date optional and out of every API response that doesn't need it; log who views what only where necessary; and settle open decision 2 (what the public sees) before deploy.

---

## 3. Hosting options

### 3.1 What has to be hosted

1. **Web app** (Next.js)
2. **API** (NestJS, always on)
3. **PostgreSQL database**
4. **File storage** (crest, record-book photos, PDFs, database backups)
5. **A domain name** (optional but recommended)

### 3.2 What shapes the choice

- **Seasonal use.** Busy for a few weeks around the meet, quiet for months. A free tier that sleeps is fine at 2 a.m. but not while a teacher is recording results.
- **Safari cookies** (section 1.3): web and API must look like one origin to the browser.
- **One developer** maintaining it for years: fewer moving parts beats a few dollars saved.
- **The school's permanent record:** backups matter more than speed.
- **Prices change.** Everything below was checked on 25 Nov 2026 from the providers' pages and docs, but **verify on the provider's pricing page before you commit.**

### 3.3 Findings that rule things in or out

| Service | What I found | What it means here |
|---|---|---|
| **Neon** (Postgres) | Free plan: 1 GB per project, 100 compute-hours/month, sleeps after 5 minutes idle (fixed on free) and wakes on the next request | Good fit for a small, seasonal database. Restore window on free is **not verified** |
| **Supabase** (Postgres) | Free projects **pause after about a week of low activity** and must be restored; Pro is $25/month | Poor fit for an app used in bursts unless you pay for Pro |
| **Render** | Free web services spin down after 15 minutes (about a minute to wake). **Free Postgres expires after 30 days.** Starter web service about $7/month | Free tier unusable for the API or database; paid Starter is fine |
| **Railway** | Hobby plan $5/month including $5 of usage; billed by usage beyond that | Always-on API plus web typically lands near the $5–10 range |
| **Vercel** | Hobby plan is for **personal, non-commercial use** only; commercial needs Pro | A school house project is probably non-commercial, but it is not personal. Ask Vercel support, or avoid the question |
| **Cloudflare R2** | 10 GB-month storage free, no egress fees, then about $0.015/GB-month | More than enough for photos and backups |
| **Hetzner Cloud VPS** | Entry servers about €4–7/month; prices were raised in 2026 and sources disagree | Cheapest all-in-one, but you run the server yourself |

### 3.4 The options

| | **A. Split, mostly free** | **B. One platform (recommended)** | **C. Supabase-centred** | **D. One small server (VPS)** |
|---|---|---|---|---|
| Web | Vercel Hobby | Railway (always on) | Railway or Vercel | Docker on the server |
| API | Railway Hobby | Railway (always on) | Railway | Docker on the server |
| Database | Neon free | Neon free (or Railway Postgres) | Supabase (Pro to avoid pausing) | Postgres in Docker |
| Files + backups | Cloudflare R2 | Cloudflare R2 | Supabase Storage / R2 | R2 or the server's disk |
| **Approx. monthly** | **about $5** (+ domain) | **about $5–10** (+ domain) | **about $25–30** | **about €5–7** (+ domain) |
| Always on during meet | Yes (API) | Yes | Yes (Pro) | Yes |
| Safari-safe | With the rewrite | With the rewrite | With the rewrite | Same box, easiest |
| Upkeep for you | Low; **two dashboards** and the Vercel terms question | **Low; one dashboard** | Low–medium | **High:** OS updates, backups, SSL, security |
| Risks | Vercel Hobby terms; two vendors | Usage-based billing (set a spend cap) | Cost; couples you to Supabase | You are the sysadmin; one server is a single point of failure |
| Best if | You want the lowest bill and accept the Vercel caveat | You want simplicity and no terms question | You want Supabase's dashboard and Auth | You enjoy running servers and want the lowest long-term cost |

### 3.5 Recommendation

**Option B.** Put the **web app and the API on Railway** (both always on), use **Neon's free Postgres** and **Cloudflare R2** for photos and backups. Expect roughly **$5–10 a month**. Reasons:
- Always on, so meet day never waits for a service to wake.
- One dashboard for web and API; no Vercel "non-commercial" question.
- The database sleeps when idle and wakes by itself (Neon free), so months of quiet cost nothing.
- Your own `pg_dump` to R2 protects the record regardless of any provider.
- Nothing locks you in: the API is a plain Node service, so it can move to a VPS or another host later.

**To keep the cost down:** set a spending cap on Railway and the Claude console; during the off-season you can scale the API down (it only needs to be fully available around the meet).
**If $0 is a hard requirement:** Option A with the API on Railway is the closest, at about $5. A genuinely free always-on API doesn't exist among the options I found.
**Choose D** only if you want to learn to run a server; it's the cheapest but the most work.

### 3.6 Domain and accounts

- A **custom domain** costs about $10–15 a year. It's optional with the same-origin rewrite, but it gives a name teachers can remember, a cleaner Google sign-in screen, and an easy move between hosts later.
- You'll need accounts for: GitHub (code + CI), Railway, Neon, Cloudflare (R2 and DNS), Google Cloud (OAuth), Anthropic (API key).

### 3.7 Checklist before going live

- [ ] Open decisions 1–5 in section 0 settled (points scheme, public privacy, host, domain, crest/name)
- [ ] Sign-in tested in **Safari**, Chrome and on an iPhone
- [ ] Only the in-charge's Gmail exists on day one; everyone else added through Users
- [ ] Backups running nightly **and a restore tested**
- [ ] Spending caps set (hosting and Claude)
- [ ] Secrets only in the host; none in Git; Google client secret rotated if it was ever shared
- [ ] Error tracking and an uptime check on `/health`
- [ ] The competitor-list PDF opens on a phone and prints in black and white
- [ ] A short "how to run a meet" guide for teachers and captains

---

## Sources (checked 25 Nov 2026; verify prices before committing)

- Neon free plan: https://neon.com/faqs/free-plan-limits-and-quotas
- Render pricing and free tier: https://render.com/pricing and https://render.com/docs/free
- Railway plans: https://docs.railway.com/pricing/plans
- Vercel Hobby and fair use: https://vercel.com/docs/plans/hobby and https://vercel.com/docs/limits/fair-use-guidelines
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Supabase pricing and project pausing: https://supabase.com/pricing and https://supabase.com/kb/faqs/platform/free-project-pausing
- Hetzner Cloud: https://www.hetzner.com/cloud (sources disagree on current prices; check the console)
- Claude models and prices: the Claude API documentation (`claude-opus-5-5` $4 / $20 per million tokens; `claude-sonnet-5-5` $2 / $10)
