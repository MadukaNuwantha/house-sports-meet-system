"use client";

import { Award } from "lucide-react";
import { useApp } from "@/lib/store";
import { RECORDS } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader, Table } from "@/components/ui/misc";
import { useHouseName } from "@/components/ui/house";

export function RecordsView() {
  const name = useHouseName()(useApp().houseId);
  return (
    <>
      <PageHeader crumbs={[{ label: "History" }, { label: "House records" }]} title="House records" subtitle={`The best performances by ${name} athletes at the sports meet`} />
      <Card>
        <CardHeader title="Current records" count={RECORDS.length} />
        <Table>
          <thead><tr><th>Event</th><th>Category</th><th>Record</th><th>Holder</th><th>Year</th></tr></thead>
          <tbody>
            {RECORDS.map((r) => (
              <tr key={r.event + r.ageGroup + r.gender}>
                <td><span className="flex items-center gap-2 font-medium text-fg"><Award className="size-4 text-amber-500" />{r.event}</span></td>
                <td className="text-fg-muted">{r.ageGroup} {r.gender === "boys" ? "Boys" : "Girls"}</td>
                <td className="font-semibold text-fg tabular-nums">{r.performance}</td>
                <td className="text-fg">{r.holder}</td>
                <td className="text-fg-muted">{r.year}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
