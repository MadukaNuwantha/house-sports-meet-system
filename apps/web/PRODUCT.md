# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **House in-charge (house mistress/master) of Oswald House.** Runs the house's sports meet: publishes the schedule, manages events, records results, adds the people who can sign in, and sets the house profile. Full control.
- **House teachers.** Help the in-charge: manage students, choose entries, record results, and approve captains' entries.
- **Student captains** (house captains, vice captain, sports captains; boys and girls). After selection trials they enter the students picked for each event; their entries wait for a teacher's approval.
- **Oswald students and parents** (public landing page, no sign-in). Follow how the house is doing: standings, schedule, past championships and the house team.

There are no school-wide admins in this product. Other houses are not users.

## Product Purpose

Replace the printed sheets and handwritten books the house uses to run its part of the inter-house sports meet. The house team tracks its competitors, entries, results, schedule, officials and history in one place, year after year, and the house's past is kept by academic year (who competed, who won, who the house mistress and captains were).

Success: the in-charge and teachers can run a whole meet from the system, captains can enter selections without paperwork, competitor lists can be printed or downloaded for meet days, and old record books are digitized so the house's history stays searchable.

## Positioning

A sports-meet system built for one house rather than the whole school: the house in-charge owns it end to end, and everything (entries, results, printouts, history, landing page) is told from the house's point of view. Other houses appear only as competitors in results and standings.

## Operating Context

- Used on **phones at the sports grounds** (entering entries and results outdoors, often in bright sunlight), on **laptops at school** (planning, schedules, reviewing), and through **printed competitor lists** carried on meet days.
- The school has three houses: **Leslie, Oswald, Nicholas**. This instance is for **Oswald**.
- Age groups by grade: U11 (Grades 3–4), U12 (5–6), U13 (7), U14 (8), U15 (9), U16 (10), U18 (11 and Post O-Level), U20 (12–13). There is no U17 or U19. "Post O-Level" is a class level between Grade 11 and Grade 12.
- Historical records are handwritten **in English** in books and printouts; teachers photograph pages and the system reads them, with a person reviewing every extracted row before it is saved.
- A meet runs over several days: heats on earlier dates, finals on finals day.

## Capabilities and Constraints

- Roles: house in-charge, house teacher, student captain. Only the in-charge manages the schedule, events, users and settings.
- **Sign-in:** Google sign-in with personal Gmail addresses (the school has no own email domain). Invite-only: the in-charge adds a person's Gmail, then shares the site link; anyone else sees a "no access" page.
- **Student records** cover only students taking part in the sports meet, not the whole school.
- **Events** are defined once (e.g. "100m") and offered to chosen age-group × gender categories; each category has its own entries and results.
- **Schedule:** the in-charge publishes which events (heats/finals) run on which day; anyone signed in can print or download that day's competitor list for the house.
- **Digitize:** photo upload → AI reads the page → names matched to existing students → human review → saved with the source photo linked.
- **House profile:** house name, school name, crest upload, and action colours extracted from the crest.
- Year-scoped data: grades, house officials and meets belong to an academic year; past years are read-only archives.
- Stack already in place: Turborepo monorepo, Next.js 16 frontend, NestJS backend planned, PostgreSQL, Google sign-in.
- **Current phase: UI only.** Screens and dialogs are built with demo data; persistence and backend come after the UI is finalized.
- **Undecided:** the points scheme (demo uses a placeholder 5/3/1, relays ×2); privacy rules for showing students' names publicly; whether this becomes a template other houses can set up for themselves (Oswald only for now).

## Brand Commitments

- Name: **Oswald House**. House colour: **orange**. The real school name and the house crest have not been provided yet (demo uses "College Sports" and a letter mark).
- The app's action colour follows the house: by default Oswald orange, or colours extracted from an uploaded crest, always kept readable.
- The user chose the clean dashboard style of a reference HR app (left sidebar with grouped sections, a "Needs you" task list, two-column cards, big numbers with small units, status pills) as the basis for the signed-in UI.

## Evidence on Hand

- No real data yet: every student, teacher, result, record and past champion in the app is generated demo data and must not be presented as real.
- No testimonials, photos, crest artwork or official results exist in the repository. Do not fabricate them.

## Product Principles

1. **The house's point of view.** Every screen answers "how is Oswald doing and what does Oswald need to do next?"
2. **Paper replacement, not paper's enemy.** Printing and PDFs stay first-class; meet days still run on sheets.
3. **People confirm, the system assists.** Digitized rows and captains' entries always pass a human check before they count.
4. **Built for the grounds.** Fast, legible, thumb-friendly use on a phone outdoors matters as much as the laptop view.
5. **Every year remembered.** Nothing a past year recorded is overwritten; history is a core feature, not an afterthought.

## Accessibility & Inclusion

- Legible in bright sunlight on phones: strong contrast for text and action colours (crest-derived colours are adjusted to stay readable).
- Users include school students as well as teachers; plain, short wording.
- Printed outputs must be readable in black and white.
