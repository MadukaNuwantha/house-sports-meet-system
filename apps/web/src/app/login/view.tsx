"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, ShieldCheck, Sun, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { useStandings } from "@/lib/selectors";
import { ACCOUNTS, CURRENT_YEAR, MEETS, SCHEDULE, roleTitle } from "@/lib/mock-data";
import { SchoolLogo } from "@/components/ui/school-logo";
import { GoogleButton } from "@/components/auth/google-button";
import { RealSignIn } from "@/components/auth/real-sign-in";
import { ApiFailure } from "@/lib/api";
import { DEMO } from "@/lib/mode";
import { useCountdown } from "@/components/landing/motion";
import { ordinal } from "@/lib/utils";

const TODAY = "2026-11-14";
const short = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** UI only: the Google button opens a demo picker instead of real Google sign-in. */
export function LoginView() {
  const router = useRouter();
  const { signInAs, signInWithToken, profile, houseId, theme, toggleTheme } = useApp();
  const table = useStandings();
  const meet = MEETS[0];
  const left = useCountdown(`${meet.date}T08:00:00`);
  const [picking, setPicking] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const place = table.findIndex((s) => s.houseId === houseId) + 1;
  const points = table.find((s) => s.houseId === houseId)?.points ?? 0;
  const next = [...SCHEDULE].filter((s) => s.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))[0];

  function enter(id: string) {
    signInAs(id);
    setPicking(false);
    setStamped(true);
    timer.current = setTimeout(() => router.push("/dashboard"), 900);
  }

  async function realSignIn(token: string, email?: string) {
    setBusy(true);
    setError(null);
    try {
      await signInWithToken(token);
      setStamped(true);
      timer.current = setTimeout(() => router.push("/dashboard"), 900);
    } catch (e) {
      if (e instanceof ApiFailure && e.code === "no_access") router.push(`/no-access?email=${encodeURIComponent(email ?? "")}`);
      else setError(e instanceof ApiFailure ? e.message : "Sign-in didn't work. Try again.");
      setBusy(false);
    }
  }

  const fields = [
    { label: "Our position", value: place ? ordinal(place) : "–", unit: "" },
    { label: "House points", value: String(points), unit: "pts" },
    { label: "Finals day", value: left ? String(left.days) : "–", unit: "days" },
  ];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-page">
      {/* Warm wash and faint track lanes */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{ background: "radial-gradient(60% 70% at 50% 45%, color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%)" }}
      />
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-72 w-full text-accent opacity-25" viewBox="0 0 1440 300" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M-40 300 C 300 120, 1140 120, 1480 300" />
        <path d="M-40 260 C 300 80, 1140 80, 1480 260" />
        <path d="M-40 220 C 300 40, 1140 40, 1480 220" />
      </svg>

      <header className="relative flex items-center justify-between gap-4 px-5 py-5 text-sm text-fg-muted sm:px-14 sm:py-8">
        <Link href="/" className="min-w-0 truncate rounded-md font-medium text-fg hover:text-accent">
          {profile.schoolName}
          <span className="hidden font-normal text-fg-muted sm:inline"> · Inter-house Sports Meet</span>
        </Link>
        <button onClick={toggleTheme} className="rounded-lg p-2 text-fg-muted hover:bg-muted hover:text-fg" aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
        <div className="ticket ticket-in flex w-full max-w-[960px] flex-col md:flex-row">
          {/* Main part */}
          <section className="flex-1 rounded-t-2xl border border-b-0 border-border bg-card p-6 sm:p-9 md:rounded-l-2xl md:rounded-tr-none md:border-b md:border-r-0 md:p-12">
            <div className="flex items-center gap-4 sm:gap-5">
              <SchoolLogo size={72} className="size-14 rounded-2xl sm:size-[72px]" />
              <div className="min-w-0">
                <h1 className="text-3xl leading-[1.05] font-semibold tracking-tight text-fg sm:text-4xl">{profile.houseName} House</h1>
                <p className="mt-1.5 text-[15px] font-medium text-accent sm:text-base">Sports Meet {CURRENT_YEAR} · House team entry</p>
              </div>
            </div>

            <dl className="mt-8 grid grid-cols-3 overflow-hidden rounded-xl border border-border sm:mt-10">
              {fields.map((f) => (
                <div key={f.label} className="border-r border-border px-3 py-3 last:border-r-0 sm:px-5 sm:py-4">
                  <dt className="text-xs text-fg-subtle">{f.label}</dt>
                  <dd className="mt-1.5 text-2xl font-semibold text-fg tabular-nums sm:text-3xl">
                    {f.value}
                    {f.unit && <span className="ml-1 text-sm font-medium text-fg-muted sm:text-[15px]">{f.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>

            {next && (
              <p className="mt-6 text-sm text-fg-muted sm:mt-8">
                Next up: <span className="font-medium text-fg">{next.eventName} {next.round.toLowerCase()}</span> · {short(next.date)}, {next.time} · {next.venue}
              </p>
            )}
          </section>

          {/* Perforated stub */}
          <section className="ticket-stub relative flex flex-col justify-between gap-6 rounded-b-2xl border border-t-0 border-border bg-accent-soft p-6 sm:p-9 md:w-[300px] md:rounded-r-2xl md:rounded-bl-none md:border-l-0">
            <span className="pointer-events-none absolute top-0 right-6 left-6 border-t-2 border-dashed border-fg-subtle/50 md:inset-y-6 md:right-auto md:left-0 md:border-t-0 md:border-l-2" aria-hidden />
            <div>
              <p className="text-sm text-fg-muted">Admit</p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-fg">House team</p>
            </div>
            <div>
              {DEMO ? <GoogleButton onClick={() => setPicking(true)} /> : <RealSignIn onToken={realSignIn} busy={busy} />}
              {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
              <p className="mt-3 flex gap-2 text-xs text-fg-muted">
                <ShieldCheck className="size-4 shrink-0" />
                Use the Gmail address your house in-charge added.
              </p>
            </div>
            <p className="hidden text-xs tracking-[0.08em] text-fg-muted md:block">
              {profile.houseName.slice(0, 3).toUpperCase()} · {CURRENT_YEAR} · ENTRY
            </p>
            {stamped && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-card/70" role="status">
                <span className="stamp rounded-lg border-[3px] border-accent px-4 py-2 text-xl font-bold tracking-widest text-accent uppercase">Signed in</span>
              </div>
            )}
          </section>
        </div>
      </main>

      {picking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && setPicking(false)}>
          <div role="dialog" aria-modal="true" aria-label="Demo sign-in" className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl">
            <div className="flex items-start justify-between border-b border-border px-5 py-4">
              <div>
                <p className="text-[15px] font-semibold text-fg">Demo sign-in</p>
                <p className="text-xs text-fg-muted">Real Google sign-in comes with the backend. Pick a demo user.</p>
              </div>
              <button onClick={() => setPicking(false)} className="rounded-lg p-1 text-fg-muted hover:bg-muted" aria-label="Close"><X className="size-5" /></button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {ACCOUNTS.filter((a) => a.status === "active").map((a) => (
                <button key={a.id} onClick={() => enter(a.id)} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-muted">
                  <span className="text-sm font-medium text-fg">{a.name}</span>
                  <span className="text-xs text-fg-muted">{a.email} · {roleTitle(a)}</span>
                </button>
              ))}
              <button onClick={() => router.push("/no-access")} className="mt-1 flex w-full flex-col rounded-lg border-t border-border px-3 py-2 text-left hover:bg-muted">
                <span className="text-sm font-medium text-fg">someone.else@gmail.com</span>
                <span className="text-xs text-fg-muted">An account the admin hasn&apos;t added</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
