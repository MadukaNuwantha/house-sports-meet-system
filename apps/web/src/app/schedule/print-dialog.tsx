"use client";

import { useState } from "react";
import type { HouseId } from "@hss/shared";
import { FileDown, Printer, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useApp } from "@/lib/store";
import { SCHEDULE, studentById } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/misc";
import { SchoolLogo } from "@/components/ui/school-logo";
import { catLabel, longDate } from "./view";

/** Print preview of a house's competitors for one day. Uses the browser's print. */
export function PrintDialog({ initialDay, days, onClose }: { initialDay: string; days: string[]; onClose: () => void }) {
  const { houseId, events, entries, profile, user } = useApp();
  const toast = useToast();
  const [day, setDay] = useState(initialDay);
  const houses: HouseId[] = [houseId];
  const items = SCHEDULE.filter((s) => s.date === day).sort((a, b) => a.time.localeCompare(b.time));

  const competitors = (eventName: string, c: { ageGroup: string; gender: string }, h: HouseId) => {
    const ev = events.find((e) => e.name === eventName && e.ageGroup === c.ageGroup && e.gender === c.gender);
    const entry = ev && entries.find((x) => x.eventId === ev.id && x.houseId === h);
    return (entry?.studentIds ?? []).map((id) => studentById(id)).filter(Boolean);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/50 print:static print:block print:bg-transparent">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-3 print:hidden">
        <p className="mr-auto font-semibold text-fg">Competitor list</p>
        <Select value={day} onChange={(e) => setDay(e.target.value)} aria-label="Day">
          {days.map((d) => <option key={d} value={d}>{longDate(d)}</option>)}
        </Select>
        <Button
          onClick={() => {
            const who = profile.houseName.toLowerCase().replace(/\s+/g, "-");
            toast(`competitors-${who}-${day}.pdf downloaded`, "Preview only. Real PDF files come with the working version.");
          }}
        >
          <FileDown className="size-4" /> Download PDF
        </Button>
        <Button variant="primary" onClick={() => window.print()}><Printer className="size-4" /> Print</Button>
        <button onClick={onClose} className="rounded-lg p-2 text-fg-muted hover:bg-muted" aria-label="Close"><X className="size-5" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-8 print:overflow-visible print:p-0">
        <div className="print-area mx-auto max-w-3xl bg-white p-8 text-[#111] shadow-xl print:max-w-none print:p-0 print:shadow-none">
          {houses.map((h, hi) => {
            const name = profile.houseName;
            return (
              <section key={h} style={hi ? { breakBefore: "page" } : undefined} className={hi ? "mt-12" : ""}>
                <header className="mb-6 flex items-center gap-4 border-b-2 border-[#111] pb-4">
                  <SchoolLogo size={48} />
                  <div className="flex-1">
                    <p className="text-lg font-bold">{profile.schoolName}</p>
                    <p className="text-sm">Sports Meet 2026 · Competitor list</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{name} House</p>
                    <p className="text-sm">{longDate(day)}</p>
                  </div>
                </header>

                {items.length === 0 && <p className="text-sm">Nothing scheduled on this day.</p>}

                {items.map((s) => (
                  <div key={s.id} className="mb-6 break-inside-avoid">
                    <p className="mb-2 text-base font-bold">
                      {s.time} · {s.eventName} · {s.round} <span className="font-normal text-[#555]">({s.venue})</span>
                    </p>
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-[#f1f1f1]">
                          <th className="w-28 border border-[#bbb] px-2 py-1 text-left">Category</th>
                          <th className="border border-[#bbb] px-2 py-1 text-left">Competitor</th>
                          <th className="w-16 border border-[#bbb] px-2 py-1 text-left">Grade</th>
                          <th className="w-20 border border-[#bbb] px-2 py-1 text-left">Adm. no.</th>
                          <th className="w-14 border border-[#bbb] px-2 py-1 text-left">Heat</th>
                          <th className="w-14 border border-[#bbb] px-2 py-1 text-left">Lane</th>
                          <th className="w-20 border border-[#bbb] px-2 py-1 text-left">Present ✓</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.categories.flatMap((c) => {
                          const list = competitors(s.eventName, c, h);
                          if (list.length === 0)
                            return [
                              <tr key={catLabel(c)}>
                                <td className="border border-[#bbb] px-2 py-1 font-medium">{catLabel(c)}</td>
                                <td colSpan={6} className="border border-[#bbb] px-2 py-1 text-[#a33]">No competitor entered</td>
                              </tr>,
                            ];
                          return list.map((st, i) => (
                            <tr key={catLabel(c) + st!.id}>
                              <td className="border border-[#bbb] px-2 py-1 font-medium">{i === 0 ? catLabel(c) : ""}</td>
                              <td className="border border-[#bbb] px-2 py-1">{st!.fullName}</td>
                              <td className="border border-[#bbb] px-2 py-1">{st!.grade}</td>
                              <td className="border border-[#bbb] px-2 py-1">{st!.admissionNo}</td>
                              <td className="border border-[#bbb] px-2 py-1" />
                              <td className="border border-[#bbb] px-2 py-1" />
                              <td className="border border-[#bbb] px-2 py-1" />
                            </tr>
                          ));
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}

                <footer className="mt-8 flex justify-between border-t border-[#bbb] pt-2 text-xs text-[#555]">
                  <span>Printed by {user.name}</span>
                  <span>Signature: ____________________</span>
                </footer>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
