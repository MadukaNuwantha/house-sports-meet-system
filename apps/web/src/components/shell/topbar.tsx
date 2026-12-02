"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTasks } from "@/lib/selectors";
import { Bell, CalendarDays, Check, ChevronDown, ChevronLeft, LogOut, Menu, Moon, Sun, UserRound } from "lucide-react";
import { useApp } from "@/lib/store";
import { ACCOUNTS, CURRENT_YEAR, YEARS, roleTitle } from "@/lib/mock-data";
import { DEMO } from "@/lib/mode";
import { cn, initials } from "@/lib/utils";

const SWITCH_ACCOUNTS = ACCOUNTS.filter((a) => a.status === "active");

export function Topbar({ collapsed, onToggle, onMobileMenu }: { collapsed: boolean; onToggle: () => void; onMobileMenu: () => void }) {
  const { year, setYear, theme, toggleTheme, user, account, signInAs, signOut, profile, isCaptain } = useApp();
  const [open, setOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const tasks = useTasks();

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
      if (!bellRef.current?.contains(e.target as Node)) setBellOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
      <button onClick={onMobileMenu} className="rounded-lg p-2 text-fg-muted hover:bg-muted lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </button>
      <button
        onClick={onToggle}
        className="-ml-9 hidden size-7 items-center justify-center rounded-full border border-border bg-card text-fg-muted hover:text-fg lg:flex"
        aria-label="Collapse sidebar"
      >
        <ChevronLeft className={cn("size-4 transition", collapsed && "rotate-180")} />
      </button>
      <div className="hidden min-w-0 sm:block">
        <p className="truncate font-semibold text-fg">{profile.schoolName}</p>
        <p className="text-xs text-fg-muted">{profile.houseName} House · Sports meet</p>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        {!isCaptain && <label className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-fg hover:bg-muted">
          <CalendarDays className="size-[18px] text-fg-muted" />
          <span className="sr-only">Academic year</span>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="cursor-pointer bg-transparent font-medium outline-none">
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
                {y === CURRENT_YEAR ? " (current)" : ""}
              </option>
            ))}
          </select>
        </label>}
        <button onClick={toggleTheme} className="rounded-lg p-2 text-fg-muted hover:bg-muted hover:text-fg" aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
        <div ref={bellRef} className="relative">
          <button onClick={() => setBellOpen((o) => !o)} className="relative rounded-lg p-2 text-fg-muted hover:bg-muted hover:text-fg" aria-label="Notifications" aria-expanded={bellOpen}>
            <Bell className="size-5" />
            {tasks.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-red-500 ring-2 ring-card" />}
          </button>
          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-lg">
              <p className="border-b border-border px-4 py-3 text-sm font-semibold text-fg">Notifications</p>
              {tasks.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-fg-muted">You&apos;re all caught up.</p>
              ) : (
                tasks.map((t) => (
                  <Link key={t.id} href={t.href} onClick={() => setBellOpen(false)} className="block border-b border-border px-4 py-3 last:border-0 hover:bg-muted">
                    <p className="text-sm font-medium text-fg">{t.title}</p>
                    <p className="text-xs text-fg-muted">{t.subtitle}</p>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        <div ref={menuRef} className="relative ml-1 border-l border-border pl-3">
          <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-3 rounded-lg py-1 pr-1 text-left">
            <span className="flex size-9 items-center justify-center rounded-full bg-muted text-sm font-semibold text-fg">{initials(user.name)}</span>
            <span className="hidden md:block">
              <span className="block text-sm font-medium text-fg">{user.name}</span>
              <span className="block text-xs text-fg-muted">{user.title}</span>
            </span>
            <ChevronDown className="size-4 text-fg-muted" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 max-h-[80vh] w-72 overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-lg">
              <div className="px-2.5 pt-1.5 pb-2">
                <p className="truncate text-sm font-medium text-fg">{user.email}</p>
                <p className="text-xs text-fg-muted">Signed in with Google</p>
              </div>
              {DEMO && <>
              <div className="my-1.5 border-t border-border" />
              <p className="px-2.5 pt-1 pb-1 text-[11px] font-medium tracking-wider text-fg-subtle uppercase">Switch user (demo)</p>
              {SWITCH_ACCOUNTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    signInAs(a.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm text-fg hover:bg-muted"
                >
                  <span>
                    {a.name} <span className="text-xs text-fg-muted">· {roleTitle(a)}</span>
                  </span>
                  {a.id === account.id && <Check className="size-4 shrink-0 text-accent" />}
                </button>
              ))}
              </>}
              <div className="my-1.5 border-t border-border" />
              <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-fg hover:bg-muted">
                <UserRound className="size-4 text-fg-muted" /> My profile
              </Link>
              <button onClick={() => { setOpen(false); void signOut(); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-red-600 hover:bg-muted">
                <LogOut className="size-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
