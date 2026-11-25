import {
  Award, BarChart3, CalendarDays, ClipboardList, History, KeyRound, LayoutGrid, ListChecks, Medal,
  ScanLine, SlidersHorizontal, Trophy, UserCog, UserRound, Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Who sees this item. Default: everyone. "staff" = in-charge and teachers. */
  show?: "incharge" | "staff";
}

export const NAV: { section: string; items: NavItem[] }[] = [
  { section: "Main", items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutGrid }] },
  {
    section: "Sports meet",
    items: [
      { label: "Meet overview", href: "/meet", icon: Trophy },
      { label: "Schedule", href: "/schedule", icon: CalendarDays },
      { label: "Events", href: "/events", icon: ListChecks },
      { label: "Entries", href: "/entries", icon: ClipboardList },
      { label: "Results", href: "/results", icon: Medal },
      { label: "Standings", href: "/leaderboard", icon: BarChart3 },
    ],
  },
  {
    section: "House",
    items: [
      { label: "Students", href: "/students", icon: Users },
      { label: "House officials", href: "/staff", icon: UserCog },
    ],
  },
  {
    section: "History",
    items: [
      { label: "Year archive", href: "/history", icon: History },
      { label: "House records", href: "/records", icon: Award },
    ],
  },
  { section: "Tools", items: [{ label: "Digitize", href: "/digitize", icon: ScanLine, show: "staff" }] },
  { section: "Me", items: [{ label: "My profile", href: "/profile", icon: UserRound }] },
  {
    section: "Manage",
    items: [
      { label: "Users", href: "/users", icon: KeyRound, show: "incharge" },
      { label: "Settings", href: "/settings", icon: SlidersHorizontal, show: "incharge" },
    ],
  },
];
