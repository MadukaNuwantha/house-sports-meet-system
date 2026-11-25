"use client";

import { useState } from "react";
import { AGE_GROUPS, DEFAULT_HOUSE_ROLES, GRADES, HOUSES } from "@hss/shared";
import { Plus, X } from "lucide-react";
import { Dialog, Field } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";

const footer = (onClose: () => void) => (
  <>
    <Button type="button" onClick={onClose}>Cancel</Button>
    <Button type="submit" variant="primary">Save</Button>
  </>
);

export function HousesDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [rows, setRows] = useState(HOUSES.map((h) => ({ id: h.id as string, name: h.name as string, colour: h.colour as string })));
  const [touched, setTouched] = useState(false);
  const bad = rows.some((r) => !r.name.trim());
  return (
    <Dialog
      title="Edit houses"
      description="House names and colours used across the system."
      onClose={onClose}
      onSubmit={(e) => { e.preventDefault(); setTouched(true); if (bad) return; toast("Houses updated"); onClose(); }}
      footer={footer(onClose)}
    >
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={r.id} className="flex items-end gap-3">
            <Field label={`House ${i + 1}`} error={touched && !r.name.trim() ? "Enter a name." : null} className="flex-1">
              <Input value={r.name} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className="w-full" />
            </Field>
            <Field label="Colour">
              <input type="color" value={r.colour} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, colour: e.target.value } : x)))} className="h-9 w-14 cursor-pointer rounded-lg border border-border bg-card p-1" />
            </Field>
          </div>
        ))}
      </div>
    </Dialog>
  );
}

export function AgeGroupsDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [map, setMap] = useState<Record<string, string[]>>(Object.fromEntries(AGE_GROUPS.map((a) => [a.code, [...a.grades]])));
  const owner = (g: string) => Object.entries(map).find(([, gs]) => gs.includes(g))?.[0];
  const toggle = (code: string, g: string) =>
    setMap((m) => {
      const next = Object.fromEntries(Object.entries(m).map(([c, gs]) => [c, gs.filter((x) => x !== g)]));
      if (!m[code].includes(g)) next[code] = [...next[code], g];
      return next;
    });
  const empty = AGE_GROUPS.filter((a) => map[a.code].length === 0).map((a) => a.code);

  return (
    <Dialog
      size="lg"
      title="Edit age groups"
      description="Tick the grades in each age group. A grade can only belong to one group."
      onClose={onClose}
      onSubmit={(e) => { e.preventDefault(); if (empty.length) return; toast("Age groups updated"); onClose(); }}
      footer={footer(onClose)}
    >
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-fg-muted">Group</th>
              {GRADES.map((g) => <th key={g} className="px-1.5 py-2 text-center text-xs font-medium text-fg-muted">{g === "Post O-Level" ? "Post O/L" : g}</th>)}
            </tr>
          </thead>
          <tbody>
            {AGE_GROUPS.map((a) => (
              <tr key={a.code} className="border-t border-border">
                <td className="px-3 py-2 font-medium whitespace-nowrap text-fg">{a.label}</td>
                {GRADES.map((g) => (
                  <td key={g} className="px-1.5 py-2 text-center">
                    <input
                      type="checkbox"
                      aria-label={`${a.label} grade ${g}`}
                      checked={map[a.code].includes(g)}
                      onChange={() => toggle(a.code, g)}
                      className="size-4 cursor-pointer accent-[var(--accent)]"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-fg-muted">
        Grades not in any group don&apos;t compete: {GRADES.filter((g) => !owner(g)).map((g) => (g.length > 2 ? g : `Grade ${g}`)).join(", ") || "none"}.
      </p>
      {empty.length > 0 && <p className="mt-1 text-xs text-red-600">{empty.join(", ")} has no grades. Give it at least one.</p>}
    </Dialog>
  );
}

export function RolesDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [roles, setRoles] = useState<string[]>([...DEFAULT_HOUSE_ROLES]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  function add() {
    const v = draft.trim();
    if (!v) return setError("Type a role name first.");
    if (roles.some((r) => r.toLowerCase() === v.toLowerCase())) return setError("That role already exists.");
    setRoles([...roles, v]);
    setDraft("");
    setError(null);
  }
  return (
    <Dialog
      title="Edit house roles"
      description="Roles you can assign in each house every year."
      onClose={onClose}
      onSubmit={(e) => { e.preventDefault(); toast("House roles updated"); onClose(); }}
      footer={footer(onClose)}
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {roles.map((r) => (
          <span key={r} className="inline-flex items-center gap-1 rounded-md bg-muted py-1 pr-1 pl-2.5 text-sm text-fg">
            {r}
            <button type="button" onClick={() => setRoles(roles.filter((x) => x !== r))} className="rounded p-0.5 text-fg-muted hover:bg-border hover:text-fg" aria-label={`Remove ${r}`}>
              <X className="size-3.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input value={draft} onChange={(e) => { setDraft(e.target.value); setError(null); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder="New role, e.g. Athletics Captain" className="flex-1" />
        <Button type="button" onClick={add}><Plus className="size-4" /> Add</Button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </Dialog>
  );
}
