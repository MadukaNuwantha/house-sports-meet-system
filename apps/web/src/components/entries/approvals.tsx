"use client";

import { useState } from "react";
import { Check, Send, UserRoundCheck, X } from "lucide-react";
import { ACCOUNTS, PENDING_ENTRIES } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/** Shown to student captains above the entry form. UI only. */
export function CaptainBanner() {
  const toast = useToast();
  const incharge = ACCOUNTS.find((a) => a.role === "house_incharge")?.name ?? "your house in-charge";
  return (
    <Card className="mb-6 flex flex-wrap items-center gap-4 border-accent/30 bg-accent-soft p-5">
      <UserRoundCheck className="size-6 shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-fg">Enter the students picked at selections</p>
        <p className="text-sm text-fg-muted">
          Choose them for each event below, then press <span className="font-medium text-fg">Submit for approval</span>. {incharge} will check them before they count.
          Selected student not in the list? Add them on the Students page first.
        </p>
      </div>
      <Button variant="primary" onClick={() => toast(`Entries sent to ${incharge} for approval`)}>
        <Send className="size-4" /> Submit for approval
      </Button>
    </Card>
  );
}

/** Entries submitted by captains, for the house in-charge / teachers to approve. UI only. */
export function PendingApprovals() {
  const toast = useToast();
  const [handled, setHandled] = useState<string[]>([]);
  const items = PENDING_ENTRIES.filter((p) => !handled.includes(p.id));
  if (!items.length) return null;

  return (
    <Card className="mb-6 border-amber-300 dark:border-amber-500/40">
      <CardHeader title="Waiting for your approval" count={items.length} />
      <div className="px-5 pb-3">
        {items.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-4 border-b border-border py-3 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{p.event}</p>
              <p className="text-sm text-fg">{p.students.join(", ")}</p>
              <p className="text-xs text-fg-muted">Submitted by {p.submittedBy} · {p.submitted}</p>
            </div>
            <div className="flex gap-2">
              <Button className="h-8 hover:text-red-600" onClick={() => { setHandled((h) => [...h, p.id]); toast(`${p.event} sent back to ${p.submittedBy}`); }}>
                <X className="size-4" /> Reject
              </Button>
              <Button variant="primary" className="h-8" onClick={() => { setHandled((h) => [...h, p.id]); toast(`${p.event} approved`); }}>
                <Check className="size-4" /> Approve
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
