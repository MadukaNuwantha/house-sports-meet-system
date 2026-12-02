"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEMO } from "@/lib/mode";
import { History } from "lucide-react";
import { useApp } from "@/lib/store";
import { CURRENT_YEAR } from "@/lib/mock-data";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isArchive, year, setYear, meLoaded, signedIn } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = pathname === "/" || pathname === "/login" || pathname === "/no-access";
  const goLogin = !DEMO && meLoaded && !signedIn && !isPublic;
  useEffect(() => {
    if (goLogin) router.replace("/login");
  }, [goLogin, router]);

  // The login screen has no sidebar or top bar.
  // Public pages have no sidebar or top bar.
  if (isPublic) return <>{children}</>;
  // Real mode: show nothing until we know who is signed in, so nobody sees a screen meant for someone else.
  if (!DEMO && (!meLoaded || !signedIn)) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} onMobileMenu={() => setMobileOpen(true)} />
        {isArchive && (
          <div className="flex items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            <History className="size-4" />
            You&apos;re viewing the {year} archive (read-only).
            <button onClick={() => setYear(CURRENT_YEAR)} className="font-medium underline underline-offset-2">
              Back to {CURRENT_YEAR}
            </button>
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
