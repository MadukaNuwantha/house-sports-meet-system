"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Entry, HouseId, PointsScheme, Result, SportsEvent } from "@hss/shared";
import { applyBrand, type BrandColours } from "./brand";
import {
  ACCOUNTS, CURRENT_YEAR, DEFAULT_POINTS, INITIAL_ENTRIES, INITIAL_EVENTS, INITIAL_RESULTS, OUR_HOUSE,
  accountById, roleTitle, type Account, type AccountRole,
} from "./mock-data";

/** The house's identity: shown on the landing page, login screen and top bar. */
export interface HouseProfile {
  houseName: string;
  schoolName: string;
  /** Crest as a data URL (browser-only until the backend stores files). */
  logo: string | null;
  /** Action colours picked from the crest; null = default blue. */
  brand: BrandColours | null;
}

interface AppState {
  /** The signed-in demo account. */
  accountId: string;
  year: number;
  theme: "light" | "dark";
  results: Result[];
  entries: Entry[];
  events: SportsEvent[];
  points: PointsScheme;
  profile: HouseProfile;
  /** Event ids a captain has sent for approval. */
  submitted: string[];
}

interface AppContextValue extends AppState {
  account: Account;
  role: AccountRole;
  /** Always our house. */
  houseId: HouseId;
  user: { name: string; title: string; email: string };
  isArchive: boolean;
  /** House in-charge: schedule, events, users and settings. */
  isInCharge: boolean;
  /** In-charge and teachers: record results, approve captains' entries. */
  canRecord: boolean;
  /** Student captain: their entries need approval. */
  isCaptain: boolean;
  signInAs: (accountId: string) => void;
  setYear: (year: number) => void;
  toggleTheme: () => void;
  saveResults: (eventId: string, results: Result[]) => void;
  saveEntry: (entry: Entry) => void;
  submitEntries: (eventIds: string[]) => void;
  setPoints: (p: PointsScheme) => void;
  setProfile: (p: HouseProfile) => void;
  resetDemo: () => void;
  eventById: (id: string) => SportsEvent | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);
const KEY = "hss-demo-state-v2";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    accountId: "ic",
    year: CURRENT_YEAR,
    theme: "light",
    results: INITIAL_RESULTS,
    entries: INITIAL_ENTRIES,
    events: INITIAL_EVENTS,
    points: DEFAULT_POINTS,
    profile: { houseName: "Oswald", schoolName: "College Sports", logo: null, brand: null },
    submitted: [],
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore of saved demo state
      setState((s) => ({ ...s, ...saved }));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    applyBrand(state.profile.brand ?? null);
    // Don't write until saved state has been read, or the defaults would overwrite it.
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const signInAs = useCallback((accountId: string) => setState((s) => ({ ...s, accountId })), []);
  const setYear = useCallback((year: number) => setState((s) => ({ ...s, year })), []);
  const toggleTheme = useCallback(() => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })), []);
  const saveResults = useCallback(
    (eventId: string, results: Result[]) => setState((s) => ({ ...s, results: [...s.results.filter((r) => r.eventId !== eventId), ...results] })),
    [],
  );
  const saveEntry = useCallback(
    (entry: Entry) =>
      setState((s) => ({
        ...s,
        entries: [...s.entries.filter((e) => e.eventId !== entry.eventId), ...(entry.studentIds.length ? [entry] : [])],
        submitted: s.submitted.filter((id) => id !== entry.eventId),
      })),
    [],
  );
  const submitEntries = useCallback(
    (eventIds: string[]) => setState((s) => ({ ...s, submitted: [...new Set([...s.submitted, ...eventIds])] })),
    [],
  );
  const setPoints = useCallback((points: PointsScheme) => setState((s) => ({ ...s, points })), []);
  const setProfile = useCallback((profile: HouseProfile) => setState((s) => ({ ...s, profile })), []);
  const resetDemo = useCallback(
    () => setState((s) => ({ ...s, results: INITIAL_RESULTS, entries: INITIAL_ENTRIES, events: INITIAL_EVENTS, points: DEFAULT_POINTS, submitted: [] })),
    [],
  );

  const value = useMemo<AppContextValue>(() => {
    const account = accountById(state.accountId) ?? ACCOUNTS[0];
    return {
      ...state,
      account,
      role: account.role,
      houseId: OUR_HOUSE,
      user: { name: account.name, email: account.email, title: roleTitle(account) },
      isArchive: state.year !== CURRENT_YEAR,
      isInCharge: account.role === "house_incharge",
      canRecord: account.role !== "student_captain",
      isCaptain: account.role === "student_captain",
      signInAs,
      setYear,
      toggleTheme,
      saveResults,
      saveEntry,
      submitEntries,
      setPoints,
      setProfile,
      resetDemo,
      eventById: (id: string) => state.events.find((e) => e.id === id),
    };
  }, [state, signInAs, setYear, toggleTheme, saveResults, saveEntry, submitEntries, setPoints, setProfile, resetDemo]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
