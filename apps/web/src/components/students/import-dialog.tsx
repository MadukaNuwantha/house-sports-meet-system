"use client";

import { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";

const COLUMNS = ["Admission no.", "Full name", "Gender", "Grade"];
const SAMPLE = [
  { adm: "14590", name: "Nethmin Silva", gender: "Boy", grade: "8", issue: null },
  { adm: "14597", name: "Imasha Herath", gender: "Girl", grade: "10", issue: null },
  { adm: "14604", name: "Chamod Perera", gender: "Boy", grade: "Post O-Level", issue: null },
  { adm: "", name: "Sachini Mendis", gender: "Girl", grade: "6", issue: "Missing admission number" },
  { adm: "14618", name: "Lahiru Bandara", gender: "Boy", grade: "14", issue: "Grade 14 doesn't exist" },
];

/** UI only: upload a spreadsheet, preview the rows, then "import". */
export function ImportDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<string | null>(null);
  const ok = SAMPLE.filter((r) => !r.issue).length;

  return (
    <Dialog
      size="lg"
      title="Import students from Excel"
      description="Upload a list of students taking part in the sports meet."
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!file} onClick={() => { toast(`${ok} students imported`); onClose(); }}>
            {file ? `Import ${ok} students` : "Import"}
          </Button>
        </>
      }
    >
      {!file ? (
        <div className="space-y-4">
          <button onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-10 text-fg-muted transition hover:border-accent hover:text-accent">
            <FileSpreadsheet className="size-9" strokeWidth={1.5} />
            <span className="text-sm font-medium">Choose an Excel or CSV file</span>
            <span className="text-xs">.xlsx, .xls or .csv</span>
          </button>
          <input ref={input} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
          <div className="rounded-lg bg-muted p-4 text-sm">
            <p className="mb-2 font-medium text-fg">Your file needs these columns</p>
            <div className="flex flex-wrap gap-1.5">{COLUMNS.map((c) => <Badge key={c}>{c}</Badge>)}</div>
            <button type="button" onClick={() => toast("Template downloaded")} className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              <Download className="size-4" /> Download template
            </button>
          </div>
          <button type="button" onClick={() => setFile("sample-students.xlsx")} className="text-xs text-fg-muted underline">
            No file to hand? Preview with a sample file
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <span className="flex items-center gap-2 font-medium text-fg"><FileSpreadsheet className="size-4" /> {file}</span>
            <Badge tone="success">{ok} ready</Badge>
            <Badge tone="warning">{SAMPLE.length - ok} need fixing</Badge>
            <button onClick={() => setFile(null)} className="ml-auto text-sm text-accent hover:underline">Choose another file</button>
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <thead><tr><th></th>{COLUMNS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {SAMPLE.map((r) => (
                  <tr key={r.name} className={r.issue ? "bg-amber-50/60 dark:bg-amber-500/5" : ""}>
                    <td>{r.issue ? <AlertTriangle className="size-4 text-amber-500" /> : <CheckCircle2 className="size-4 text-emerald-500" />}</td>
                    <td className="text-fg-muted tabular-nums">{r.adm || "–"}</td>
                    <td className="text-fg">{r.name}{r.issue && <span className="block text-xs text-amber-700 dark:text-amber-300">{r.issue}</span>}</td>
                    <td className="text-fg-muted">{r.gender}</td>
                    <td className="text-fg-muted">{r.grade}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-fg-muted">Rows that need fixing are skipped. Correct them in the file and import again.</p>
        </div>
      )}
    </Dialog>
  );
}
