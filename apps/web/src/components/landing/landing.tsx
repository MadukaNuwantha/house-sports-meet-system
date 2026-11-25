"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AGE_GROUPS, HOUSES } from "@hss/shared";
import {
  ArrowRight, BarChart3, CalendarDays, ClipboardList, Clock, Crown, History, MapPin, Menu, Moon, Printer, ScanLine, ShieldCheck, Sun, Trophy, X,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { CURRENT_YEAR, HISTORY, MEETS, OFFICIALS, OUR_HOUSE, OUR_STUDENTS, SCHEDULE, type ScheduleItem } from "@/lib/mock-data";
import { standings } from "@/lib/points";
import { SchoolLogo } from "@/components/ui/school-logo";
import { HouseCrest, house, useHouseName } from "@/components/ui/house";
import { GoogleButton } from "@/components/auth/google-button";
import { cn, initials, ordinal } from "@/lib/utils";
import { CountUp, Reveal, ScrollProgress, useCountdown, useInView } from "./motion";

const TODAY = "2026-11-14";
const NAV = [
  { href: "#standings", label: "Standings" },
  { href: "#schedule", label: "Schedule" },
  { href: "#team", label: "Our team" },
  { href: "#champions", label: "Champions" },
];

function ageRange(item: ScheduleItem) {
  const groups = [...new Set(item.categories.map((c) => c.ageGroup))].sort((a, b) => AGE_GROUPS.findIndex((x) => x.code === a) - AGE_GROUPS.findIndex((x) => x.code === b));
  const genders = new Set(item.categories.map((c) => c.gender));
  const idx = groups.map((g) => AGE_GROUPS.findIndex((x) => x.code === g));
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  const range = groups.length > 2 && contiguous ? `${groups[0]}–${groups[groups.length - 1]}` : groups.join(", ");
  return `${range} · ${genders.size === 2 ? "Boys & Girls" : genders.has("boys") ? "Boys" : "Girls"}`;
}

export function Landing() {
  const { profile, results, events, points, theme, toggleTheme, houseId } = useApp();
  const houseLabel = `${profile.houseName} House`;
  const meet = MEETS[0];
  const table = useMemo(() => standings(results, events, points), [results, events, points]);
  const done = new Set(results.map((r) => r.eventId)).size;

  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-fg">
      <ScrollProgress />
      <TopNav name={houseLabel} theme={theme} toggleTheme={toggleTheme} />
      <Hero
        name={houseLabel}
        school={profile.schoolName}
        date={meet.date}
        venue={meet.venue}
        place={table.findIndex((s) => s.houseId === houseId) + 1}
        pts={table.find((s) => s.houseId === houseId)?.points ?? 0}
        titles={HISTORY.filter((y) => y.champion === houseId).length}
      />

      {/* Stats strip */}
      <section className="border-y border-border bg-page">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          {[
            { v: OUR_STUDENTS.length, l: "Athletes in the house" },
            { v: events.length, l: "Events this year" },
            { v: results.filter((r) => r.houseId === houseId && r.place === 1).length, l: "Gold medals so far" },
            { v: HISTORY.filter((y) => y.champion === houseId).length, l: "Championships won" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i * 80} className="text-center">
              <CountUp value={s.v} className="text-4xl font-semibold tracking-tight text-fg" />
              <p className="mt-1 text-sm text-fg-muted">{s.l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Standings table={table} done={done} total={events.length} />
      <Schedule />
      <Team />
      <Champions />
      <Features />

      {/* Closing call to action */}
      <section className="px-6 py-24">
        <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#16130f] px-8 py-16 text-center text-white sm:px-16">
          <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
            {HOUSES.map((h, i) => (
              <span key={h.id} className="absolute size-72 rounded-full blur-3xl" style={{ background: h.colour, opacity: 0.35, left: `${i * 35 - 10}%`, top: i === 1 ? "40%" : "-30%" }} />
            ))}
          </div>
          <div className="relative">
            <span className="mx-auto mb-5 block h-1 w-16 rounded-full bg-accent" />
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">House team, sign in here</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Manage our students and entries, record results and print competitor lists. Use the Gmail address you gave the house in-charge.</p>
            <div className="mx-auto mt-8 max-w-xs">
              <SignInButton />
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border bg-page">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
          <div className="flex items-center gap-3">
            <SchoolLogo size={36} />
            <div>
              <p className="font-semibold text-fg">{houseLabel}</p>
              <p className="text-xs text-fg-muted">{profile.schoolName} · Sports Meet {CURRENT_YEAR}</p>
            </div>
          </div>
          <nav className="flex flex-wrap justify-center gap-5 text-sm text-fg-muted">
            {NAV.map((n) => <a key={n.href} href={n.href} className="hover:text-fg">{n.label}</a>)}
            <Link href="/login" className="hover:text-fg">Sign in</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function SignInButton() {
  const router = useRouter();
  return <GoogleButton onClick={() => router.push("/login")} />;
}

function TopNav({ name, theme, toggleTheme }: { name: string; theme: string; toggleTheme: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all", scrolled ? "border-b border-border bg-bg/85 backdrop-blur-lg" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <SchoolLogo size={34} />
          <span className="truncate font-semibold text-fg">{name}</span>
        </a>
        <nav className="ml-8 hidden gap-6 text-sm text-fg-muted md:flex">
          {NAV.map((n) => <a key={n.href} href={n.href} className="transition hover:text-fg">{n.label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={toggleTheme} className="rounded-lg p-2 text-fg-muted hover:bg-muted hover:text-fg" aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link href="/login" className="hidden h-9 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg transition hover:opacity-90 sm:inline-flex">Sign in</Link>
          <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-fg-muted hover:bg-muted md:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-bg px-6 py-3 md:hidden">
          {[...NAV, { href: "/login", label: "Sign in" }].map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-2.5 text-fg">{n.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

function Hero({ name, school, date, venue, place, pts, titles }: { name: string; school: string; date: string; venue: string; place: number; pts: number; titles: number }) {
  const colour = house(OUR_HOUSE).colour;
  const left = useCountdown(`${date}T08:00:00`);
  const dateLabel = new Date(date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return (
    <section id="top" className="relative overflow-hidden px-6 pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {[colour, "var(--accent)", colour].map((c, i) => (
          <span
            key={i}
            className="animate-float absolute rounded-full blur-3xl"
            style={{ background: c, opacity: 0.16, width: 420, height: 420, left: ["-8%", "60%", "25%"][i], top: ["-10%", "5%", "55%"][i], animationDelay: `${i * 1.5}s` }}
          />
        ))}
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-sm text-fg-muted backdrop-blur">
              <span className="size-2 animate-pulse rounded-full bg-accent" /> Live · Sports Meet {CURRENT_YEAR}
            </span>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-6 text-5xl leading-[1.05] font-semibold tracking-tight text-fg sm:text-6xl lg:text-7xl">
              {name}
              <span
                className="mt-2 block bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(90deg, var(--accent), ${colour})` }}
              >
                Sports Meet {CURRENT_YEAR}
              </span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-lg text-fg-muted">
              {school}. Follow how we&apos;re doing: live standings, our schedule and every year since {HISTORY[HISTORY.length - 1]?.year}.
            </p>
          </Reveal>
          <Reveal delay={240} className="mt-8 flex flex-wrap gap-3">
            <a href="#standings" className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-fg shadow-lg shadow-accent/25 transition hover:opacity-90">
              See live standings <ArrowRight className="size-4" />
            </a>
            <a href="#schedule" className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-5 font-medium text-fg transition hover:bg-muted">
              <CalendarDays className="size-4" /> Schedule
            </a>
          </Reveal>
          <Reveal delay={320} className="mt-10">
            <p className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
              <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /> Finals day · {dateLabel}</span>
              <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {venue}</span>
            </p>
            <div className="grid max-w-sm grid-cols-4 gap-2 sm:gap-3">
              {(["days", "hours", "minutes", "seconds"] as const).map((k) => (
                <div key={k} className="rounded-xl border border-border bg-card/80 py-3 text-center backdrop-blur">
                  <p className="text-2xl font-semibold text-fg tabular-nums">{left ? String(left[k]).padStart(2, "0") : "--"}</p>
                  <p className="text-[10px] tracking-wider text-fg-muted uppercase sm:text-[11px]">{k}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative mx-auto hidden aspect-square w-full max-w-md lg:block">
          <div className="absolute inset-8 rounded-[2.5rem] border border-border bg-card/70 shadow-2xl backdrop-blur" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-float"><SchoolLogo size={180} className="rounded-3xl shadow-xl" /></div>
          </div>
          {[
            { k: "Position", v: place ? ordinal(place) : "–" },
            { k: "Points", v: String(pts) },
            { k: "Titles", v: String(titles) },
          ].map((c, i) => (
            <div
              key={c.k}
              className="animate-float absolute rounded-xl border border-border bg-card px-4 py-2.5 shadow-lg"
              style={{ left: ["-4%", "62%", "8%"][i], top: ["10%", "22%", "76%"][i], animationDelay: `${i * 0.8 + 0.5}s` }}
            >
              <p className="text-[11px] tracking-wider text-fg-muted uppercase">{c.k}</p>
              <p className="text-lg font-semibold text-fg">{c.v}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-12 max-w-2xl">
      <p className="text-sm font-medium tracking-wider text-accent uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-fg-muted">{sub}</p>}
    </Reveal>
  );
}

function Standings({ table, done, total }: { table: ReturnType<typeof standings>; done: number; total: number }) {
  const houseName = useHouseName();
  const max = Math.max(1, ...table.map((s) => s.points));
  const [barsRef, barsIn] = useInView<HTMLDivElement>(0.3);
  return (
    <section id="standings" className="scroll-mt-20 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow="Live standings" title="How are we doing?" sub={`${done} of ${total} events finished. Points update as results come in.`} />
        <div ref={barsRef} className="grid gap-6 md:grid-cols-3">
          {table.map((s, i) => {
            const h = house(s.houseId);
            return (
              <Reveal key={s.houseId} delay={i * 120}>
                <div className={cn("relative h-full overflow-hidden rounded-2xl border bg-card p-7 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover", s.houseId === OUR_HOUSE ? "border-transparent" : "border-border")} style={s.houseId === OUR_HOUSE ? { boxShadow: `0 0 0 2px ${h.colour}, var(--card-shadow)` } : undefined}>
                  <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: h.colour }} />
                  <div className="flex items-start justify-between">
                    <HouseCrest id={s.houseId} size={52} />
                    {i === 0 ? <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"><Crown className="size-3.5" /> Leading</span> : <span className="text-sm text-fg-muted">{ordinal(i + 1)}</span>}
                  </div>
                  <p className="mt-5 text-2xl font-semibold text-fg">{houseName(s.houseId)}{s.houseId === OUR_HOUSE && <span className="ml-2 align-middle text-sm font-medium text-fg-muted">(us)</span>}</p>
                  <p className="mt-2"><CountUp value={s.points} className="text-5xl font-semibold tracking-tight text-fg" /> <span className="text-fg-muted">pts</span></p>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full transition-[width] duration-[1400ms] ease-out" style={{ width: barsIn ? `${(s.points / max) * 100}%` : "0%", background: h.colour, transitionDelay: `${i * 150}ms` }} />
                  </div>
                  <div className="mt-5 grid grid-cols-3 text-center text-sm">
                    {[["Gold", s.firsts, "#d4a017"], ["Silver", s.seconds, "#9ca3af"], ["Bronze", s.thirds, "#b0703a"]].map(([l, n, c]) => (
                      <div key={l as string}>
                        <p className="font-semibold text-fg tabular-nums">{n}</p>
                        <p className="flex items-center justify-center gap-1 text-xs text-fg-muted"><span className="size-2 rounded-full" style={{ background: c as string }} />{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Schedule() {
  const days = [...new Set(SCHEDULE.map((s) => s.date))].filter((d) => d >= TODAY).sort();
  return (
    <section id="schedule" className="scroll-mt-20 bg-page px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow="Schedule" title="What's coming up" sub="Heats and finals, published by the house in-charge." />
        <div className="grid gap-6 lg:grid-cols-2">
          {days.map((d, di) => (
            <Reveal key={d} delay={di * 120} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-4">
                <div className="flex size-14 flex-col items-center justify-center rounded-xl bg-accent text-accent-fg">
                  <span className="text-xl leading-none font-semibold">{new Date(d + "T00:00:00").getDate()}</span>
                  <span className="text-[11px] font-medium uppercase">{new Date(d + "T00:00:00").toLocaleString("en", { month: "short" })}</span>
                </div>
                <div>
                  <p className="text-lg font-semibold text-fg">{new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long" })}</p>
                  <p className="text-sm text-fg-muted">{SCHEDULE.some((s) => s.date === d && s.round === "Final") ? "Finals" : "Heats"}</p>
                </div>
              </div>
              <ol className="relative space-y-4 border-l-2 border-border pl-6">
                {SCHEDULE.filter((s) => s.date === d).sort((a, b) => a.time.localeCompare(b.time)).map((s) => (
                  <li key={s.id} className="relative">
                    <span className="absolute top-1.5 -left-[31px] size-3 rounded-full border-2 border-card bg-accent" />
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span className="flex items-center gap-1 text-sm font-semibold text-fg tabular-nums"><Clock className="size-3.5 text-fg-muted" />{s.time}</span>
                      <span className="font-semibold text-fg">{s.eventName}</span>
                      <span className="text-sm text-fg-muted">{s.round}</span>
                    </div>
                    <p className="text-sm text-fg-muted">{ageRange(s)} · {s.venue}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Team() {
  const { profile } = useApp();
  const o = OFFICIALS[CURRENT_YEAR][OUR_HOUSE];
  const colour = house(OUR_HOUSE).colour;
  const people = [
    { role: "House mistress", name: o.mistress },
    { role: "House captain (boys)", name: o.captainBoys },
    { role: "House captain (girls)", name: o.captainGirls },
    { role: "Vice captain", name: o.viceCaptain },
  ];
  return (
    <section id="team" className="scroll-mt-20 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow="Our team" title={`The people behind ${profile.houseName}`} sub={`House officials for ${CURRENT_YEAR}.`} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {people.map((p, i) => (
            <Reveal key={p.role} delay={i * 100}>
              <div className="h-full rounded-2xl border border-border bg-card p-6 text-center shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
                <span className="mx-auto flex size-16 items-center justify-center rounded-full text-xl font-semibold text-white" style={{ background: `linear-gradient(135deg, ${colour}, color-mix(in oklab, ${colour} 55%, black))` }}>
                  {initials(p.name)}
                </span>
                <p className="mt-4 font-semibold text-fg">{p.name}</p>
                <p className="text-sm text-fg-muted">{p.role}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Champions() {
  const houseName = useHouseName();
  const years = [...HISTORY].sort((a, b) => a.year - b.year);
  return (
    <section id="champions" className="scroll-mt-20 bg-page px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow="Hall of champions" title="Our championship years" sub="Every year since 2019, with the years we lifted the trophy highlighted." />
        <div className="relative">
          <div className="absolute top-7 right-0 left-0 hidden h-0.5 bg-border md:block" />
          <ol className="grid grid-cols-2 gap-6 sm:grid-cols-4 md:grid-cols-7">
            {years.map((y, i) => {
              const h = house(y.champion);
              const ours = y.champion === OUR_HOUSE;
              return (
                <Reveal as="li" key={y.year} delay={i * 90} className="relative flex flex-col items-center text-center">
                  <span className={cn("relative z-10 flex size-14 items-center justify-center rounded-full border-4 border-page shadow-md", ours ? "text-white" : "bg-muted text-fg-subtle")} style={ours ? { background: h.colour } : undefined}>
                    <Trophy className="size-6" />
                  </span>
                  <p className="mt-3 text-lg font-semibold text-fg">{y.year}</p>
                  <p className={cn("text-sm font-medium", !ours && "text-fg-muted")} style={ours ? { color: h.colour } : undefined}>{ours ? "Champions" : `Won by ${houseName(y.champion)}`}</p>
                  <p className="text-xs text-fg-muted">{y.points[y.champion]} pts</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: BarChart3, title: "Live results", text: "Points and standings update the moment a result is recorded." },
    { icon: ClipboardList, title: "Entries & selections", text: "Teachers and captains enter the students picked at selections." },
    { icon: Printer, title: "Printable lists", text: "Print or download each day's competitor list for your house." },
    { icon: ScanLine, title: "Old books, digitized", text: "Photograph handwritten records and the system reads them for you." },
    { icon: History, title: "Every year remembered", text: "Our results, house mistresses and captains kept year by year." },
    { icon: ShieldCheck, title: "Secure sign-in", text: "Google sign-in. Only people added by the house in-charge can get in." },
  ];
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHead eyebrow="For the whole house" title="Everything our house needs for the sports meet" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-card transition hover:border-accent/40 hover:shadow-card-hover">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent"><f.icon className="size-5" /></span>
                <p className="mt-4 font-semibold text-fg">{f.title}</p>
                <p className="mt-1 text-sm text-fg-muted">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
