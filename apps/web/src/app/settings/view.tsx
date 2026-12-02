"use client";

import { useState } from "react";
import { AGE_GROUPS, DEFAULT_HOUSE_ROLES, HOUSES } from "@hss/shared";
import { Check, Pencil, ShieldAlert } from "lucide-react";
import { useApp } from "@/lib/store";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Input, PageHeader, Table } from "@/components/ui/misc";
import { HouseDot } from "@/components/ui/house";
import { AgeGroupsDialog, HousesDialog, RolesDialog } from "./dialogs";
import { HouseProfileCard } from "./house-profile";

const DEFAULT_PLACES = "5, 3, 1";

export function SettingsView() {
  const { isInCharge, points, setPoints, resetDemo, profile } = useApp();
  const [places, setPlaces] = useState(points.places.join(", "));
  const [relay, setRelay] = useState(String(points.relayMultiplier));
  const [saved, setSaved] = useState(false);
  const [dialog, setDialog] = useState<"houses" | "ages" | "roles" | null>(null);
  const editBtn = (d: "houses" | "ages" | "roles") => <Button variant="outline" className="h-11 sm:h-8" onClick={() => setDialog(d)}><Pencil className="size-3.5" /> Edit</Button>;

  if (!isInCharge)
    return (
      <>
        <PageHeader crumbs={[{ label: "Settings" }]} title="Settings" />
        <Card><EmptyState icon={<ShieldAlert className="size-5" />} title="House in-charge only">Only the house in-charge can change settings.</EmptyState></Card>
      </>
    );

  const parsed = places.split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n) && n >= 0);

  return (
    <>
      <PageHeader crumbs={[{ label: "Settings" }]} title="Settings" subtitle="House details and meet rules. Changing these updates the whole system." />
      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        {/* Re-mount when the saved profile changes (e.g. after it loads), so the form shows it. */}
        <HouseProfileCard key={`${profile.houseName}|${profile.schoolName}|${profile.logo?.length ?? 0}|${profile.brand?.base ?? ""}`} />
        <Card>
          <CardHeader title="Points scheme" action={<Badge tone="warning">Placeholder</Badge>} />
          <CardBody className="space-y-4">
            <label className="block text-sm"><span className="mb-1 block text-fg-muted">Points for 1st, 2nd, 3rd … (comma separated)</span><Input value={places} onChange={(e) => { setPlaces(e.target.value); setSaved(false); }} className="w-full" /></label>
            <label className="block text-sm"><span className="mb-1 block text-fg-muted">Relay multiplier</span><Input type="number" min={1} value={relay} onChange={(e) => { setRelay(e.target.value); setSaved(false); }} className="w-32" /></label>
            <div className="flex items-center justify-end gap-3">
              {saved && <span className="flex items-center gap-1 text-sm text-emerald-600"><Check className="size-4" /> Saved · leaderboard recalculated</span>}
              <Button variant="primary" disabled={!parsed.length} onClick={() => { setPoints({ places: parsed, relayMultiplier: Number(relay) || 1 }); setSaved(true); }}>Save</Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Houses in the school" action={editBtn("houses")} />
          <Table>
            <thead><tr><th>House</th><th>Colour</th></tr></thead>
            <tbody>{HOUSES.map((h) => <tr key={h.id}><td><span className="flex items-center gap-2 font-medium text-fg"><HouseDot id={h.id} />{h.name}</span></td><td className="font-mono text-xs text-fg-muted">{h.colour}</td></tr>)}</tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Age groups" action={editBtn("ages")} />
          <Table>
            <thead><tr><th>Group</th><th>Grades</th></tr></thead>
            <tbody>{AGE_GROUPS.map((a) => <tr key={a.code}><td className="font-medium text-fg">{a.label}</td><td className="text-fg-muted">{a.grades.join(", ")}</td></tr>)}</tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="House roles" action={editBtn("roles")} />
          <CardBody className="flex flex-wrap gap-2">{DEFAULT_HOUSE_ROLES.map((r) => <Badge key={r}>{r}</Badge>)}</CardBody>
        </Card>

        <Card>
          <CardHeader title="Demo data" />
          <CardBody>
            <p className="mb-4 text-sm text-fg-muted">Results, entries and settings you change are saved in this browser only. Reset to start over.</p>
            <Button onClick={() => { if (confirm("Reset all demo results, entries and points?")) { resetDemo(); setPlaces(DEFAULT_PLACES); setRelay("2"); } }}>Reset demo data</Button>
          </CardBody>
        </Card>
      </div>
      {dialog === "houses" && <HousesDialog onClose={() => setDialog(null)} />}
      {dialog === "ages" && <AgeGroupsDialog onClose={() => setDialog(null)} />}
      {dialog === "roles" && <RolesDialog onClose={() => setDialog(null)} />}
    </>
  );
}
