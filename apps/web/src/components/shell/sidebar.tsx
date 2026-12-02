"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";
import { SchoolLogo } from "@/components/ui/school-logo";

export function Sidebar({ collapsed, mobileOpen, onClose }: { collapsed: boolean; mobileOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { isInCharge, isCaptain, profile } = useApp();

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card transition-[width,translate] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          collapsed && "lg:w-[72px]",
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5">
          <SchoolLogo size={32} />
          {!collapsed && <span className="truncate text-lg font-semibold tracking-tight text-fg">{profile.houseName} House</span>}
          <button className="ml-auto text-fg-muted lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV.map((group) => {
            const items = group.items.filter((i) => !(isCaptain && i.hideForCaptain) && (!i.show || (i.show === "incharge" ? isInCharge : !isCaptain)));
            if (!items.length) return null;
            return (
              <div key={group.section} className="mb-5">
                {!collapsed && <p className="mb-1.5 px-3 text-[11px] font-medium tracking-wider text-fg-subtle uppercase">{group.section}</p>}
                {items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition",
                        active ? "bg-accent-soft font-medium text-accent" : "text-fg-muted hover:bg-muted hover:text-fg",
                        collapsed && "lg:justify-center lg:px-0",
                      )}
                    >
                      <item.icon className="size-[18px] shrink-0" strokeWidth={1.75} />
                      <span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
