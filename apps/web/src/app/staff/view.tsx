"use client";

import { useState } from "react";
import { DEFAULT_HOUSE_ROLES } from "@hss/shared";
import { Pencil, Plus } from "lucide-react";
import { useApp } from "@/lib/store";
import { OFFICIALS } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, Field } from "@/components/ui/dialog";
import { Input, PageHeader, Select, Table } from "@/components/ui/misc";
import { useHouseName } from "@/components/ui/house";
import { useToast } from "@/components/ui/toast";
import { initials } from "@/lib/utils";

const ROLE_OPTIONS = [
  "House Mistress",
  "House Master",
  "House Captain (Boys)",
  "House Captain (Girls)",
  "Vice Captain",
  "Sports Captain (Boys)",
  "Sports Captain (Girls)",
  ...DEFAULT_HOUSE_ROLES.filter((r) => !["House Mistress", "House Master", "House Captain", "Vice Captain", "Sports Captain"].includes(r)),
];

export function StaffView() {
  const { year, houseId, isArchive, isInCharge } = useApp();
  const houseName = useHouseName()(houseId);
  const [dialog, setDialog] = useState<{ name?: string; role?: string } | null>(null);
  const o = OFFICIALS[year][houseId];
  const rows = [
    { name: o.mistress, role: "House Mistress", type: "Staff" },
    { name: o.captainBoys, role: "House Captain (Boys)", type: "Student" },
    { name: o.captainGirls, role: "House Captain (Girls)", type: "Student" },
    { name: o.viceCaptain, role: "Vice Captain", type: "Student" },
  ];
  const canEdit = isInCharge && !isArchive;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "House" }, { label: "House officials" }]}
        title="House officials"
        subtitle={`Who held each ${houseName} role in ${year}. Pick another year at the top to see past officials.`}
        actions={canEdit && <Button variant="primary" onClick={() => setDialog({})}><Plus className="size-4" /> Assign role</Button>}
      />
      <Card>
        <CardHeader title={`${year} officials`} count={rows.length} />
        <Table>
          <thead><tr><th>Name</th><th>Role</th><th>Type</th>{canEdit && <th></th>}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.role}>
                <td><span className="flex items-center gap-3 font-medium text-fg"><span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-fg-muted">{initials(r.name)}</span>{r.name}</span></td>
                <td className="text-fg">{r.role}</td>
                <td className="text-fg-muted">{r.type}</td>
                {canEdit && (
                  <td className="text-right">
                    <Button variant="ghost" className="h-11 sm:h-8 px-2.5" onClick={() => setDialog({ name: r.name, role: r.role })} aria-label={`Change ${r.role}`}>
                      <Pencil className="size-4" /> Change
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      {dialog && <AssignRoleDialog initial={dialog} year={year} onClose={() => setDialog(null)} />}
    </>
  );
}

/** UI only: assign a person to a house role for the year. */
function AssignRoleDialog({ initial, year, onClose }: { initial: { name?: string; role?: string }; year: number; onClose: () => void }) {
  const toast = useToast();
  const [roleName, setRoleName] = useState(initial.role ?? "");
  const [name, setName] = useState(initial.name ?? "");
  const [touched, setTouched] = useState(false);
  const isStaff = /mistress|master/i.test(roleName);
  const errors = { role: !roleName ? "Choose a role." : null, name: !name.trim() ? (isStaff ? "Enter the teacher's name." : "Enter the student's name.") : null };
  const err = (k: keyof typeof errors) => (touched ? errors[k] : null);

  return (
    <Dialog
      title={initial.role ? "Change role holder" : "Assign house role"}
      description={`For the ${year} academic year`}
      onClose={onClose}
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (Object.values(errors).some(Boolean)) return;
        toast(`${name.trim()} assigned as ${roleName}`);
        onClose();
      }}
      footer={<><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save</Button></>}
    >
      <div className="grid gap-4">
        <Field label="Role" error={err("role")}>
          <Select value={roleName} onChange={(e) => setRoleName(e.target.value)} disabled={!!initial.role} className="w-full">
            <option value="">Select role…</option>
            {ROLE_OPTIONS.map((r) => <option key={r}>{r}</option>)}
          </Select>
        </Field>
        <Field label={isStaff ? "Teacher" : "Student"} error={err("name")} hint={isStaff ? "Type the teacher's name, e.g. Mrs. N. Perera" : "Start typing a student's name"}>
          <Input autoFocus={!!initial.role} value={name} onChange={(e) => setName(e.target.value)} placeholder={isStaff ? "Mrs. N. Perera" : "Search students…"} className="w-full" />
        </Field>
      </div>
    </Dialog>
  );
}
