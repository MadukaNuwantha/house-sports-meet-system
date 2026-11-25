"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Camera, Check, FileImage, Loader2, ScanLine, Upload } from "lucide-react";
import { HOUSES } from "@hss/shared";
import { useApp } from "@/lib/store";
import { UPLOADS, YEARS } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, PageHeader, Select } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

const SAMPLE = [
  { place: "1st", name: "Sahan Perera", read: "Sahan Perera", house: "oswald", perf: "12.41s", sure: true },
  { place: "2nd", name: "Dineth Fernando", read: "Dinith Fernado", house: "leslie", perf: "12.58s", sure: false },
  { place: "3rd", name: "Akila Mendis", read: "Akila Mendis", house: "nicholas", perf: "12.9?s", sure: false },
];

export function DigitizeView() {
  const { isCaptain } = useApp();
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [file, setFile] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const queue = UPLOADS;
  const [newUpload, setNewUpload] = useState<string | null>(null);
  const current =
    reviewing === "new" && newUpload
      ? { id: "new", title: newUpload, uploadedBy: "You", kind: "Results", status: "pending" as const, rows: 3, uncertain: 2 }
      : queue.find((u) => u.id === reviewing);

  if (isCaptain)
    return (
      <>
        <PageHeader crumbs={[{ label: "Tools" }, { label: "Digitize" }]} title="Digitize old records" />
        <Card><p className="px-6 py-12 text-center text-sm text-fg-muted">Only teachers can upload and review old records.</p></Card>
      </>
    );

  return (
    <>
      <PageHeader crumbs={[{ label: "Tools" }, { label: "Digitize" }]} title="Digitize old records" subtitle="Photograph handwritten books, let the system read them, then review and confirm." />

      {current ? (
        <Card>
          <CardHeader title={`Review · ${current.title}`} action={<Button variant="ghost" onClick={() => setReviewing(null)}>Back to queue</Button>} />
          <div className="grid gap-6 px-5 pb-5 lg:grid-cols-2">
            <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted text-fg-muted">
              <FileImage className="mb-2 size-10" strokeWidth={1.25} />
              <p className="text-sm">Uploaded photo appears here</p>
              <p className="text-xs">(zoom and pan in the real version)</p>
            </div>
            <div>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <label className="text-sm"><span className="mb-1 block text-fg-muted">Event</span><Input defaultValue="100m" className="w-full" /></label>
                <label className="text-sm"><span className="mb-1 block text-fg-muted">Age group</span><Input defaultValue="U18 Boys" className="w-full" /></label>
              </div>
              <p className="mb-2 text-sm font-medium text-fg">Extracted results</p>
              {SAMPLE.map((r) => (
                <div key={r.place} className={cn("mb-2 rounded-lg border p-3", r.sure ? "border-border" : "border-amber-300 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-500/5")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-10 text-sm font-semibold text-fg">{r.place}</span>
                    <Input defaultValue={r.name} className="flex-1" />
                    <Select defaultValue={r.house}>{HOUSES.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</Select>
                    <Input defaultValue={r.perf} className="w-24" />
                  </div>
                  {!r.sure && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="size-3.5" /> Read as &ldquo;{r.read}&rdquo;. {r.read !== r.name ? `Matched to student “${r.name}”. Please check.` : "Unclear handwriting. Please check."}
                    </p>
                  )}
                </div>
              ))}
              <div className="mt-4 flex justify-end gap-2">
                <Button onClick={() => { toast("Draft saved"); setReviewing(null); }}>Save draft</Button>
                <Button variant="primary" onClick={() => { setConfirmed((c) => [...c, current.id]); toast(`${current.title} confirmed`); setReviewing(null); }}><Check className="size-4" /> Confirm & save</Button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <Card>
            <CardHeader title="Upload a page" />
            <div className="space-y-3 px-5 pb-5">
              <div className="grid grid-cols-2 gap-3">
                <Select defaultValue={2019}>{YEARS.map((y) => <option key={y}>{y}</option>)}</Select>
                <Select defaultValue="results"><option value="results">Results page</option><option value="house">House list</option><option value="entries">Entry sheet</option></Select>
              </div>
              <button onClick={() => input.current?.click()} className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-10 text-fg-muted transition hover:border-accent hover:text-accent">
                {file ? <FileImage className="size-8" /> : <Camera className="size-8" strokeWidth={1.5} />}
                <span className="text-sm font-medium">{file ?? "Take a photo or choose an image"}</span>
                <span className="text-xs">JPG or PNG · one book page per photo</span>
              </button>
              <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
              <Button variant="primary" className="w-full" disabled={!file} onClick={() => {
                  setReading(true);
                  setTimeout(() => { setReading(false); setNewUpload(file); setFile(null); setReviewing("new"); }, 1800);
                }}>
                <Upload className="size-4" /> Upload & read
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Review queue" count={queue.filter((u) => u.status === "pending" && !confirmed.includes(u.id)).length} />
            <div className="px-3 pb-3">
              {queue.map((u, i) => {
                const done = u.status === "confirmed" || confirmed.includes(u.id);
                return (
                  <div key={u.id} className={cn("flex items-center gap-4 px-2 py-3", i && "border-t border-border")}>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-fg-muted"><ScanLine className="size-[18px]" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-fg">{u.title}</p>
                      <p className="truncate text-sm text-fg-muted">{u.kind} · {u.rows} rows read{u.uncertain && !done ? ` · ${u.uncertain} to check` : ""} · {u.uploadedBy}</p>
                    </div>
                    {done ? <Badge tone="success">Confirmed</Badge> : <Button onClick={() => setReviewing(u.id)}>Review</Button>}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
      {reading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="status" className="flex w-full max-w-xs flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center shadow-xl">
            <Loader2 className="size-8 animate-spin text-accent" />
            <p className="font-medium text-fg">Reading the page…</p>
            <p className="text-sm text-fg-muted">Finding names, events and places. You&apos;ll check everything before it&apos;s saved.</p>
          </div>
        </div>
      )}
    </>
  );
}
