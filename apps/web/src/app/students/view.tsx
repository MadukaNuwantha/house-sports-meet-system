"use client";

import Link from "next/link";
import { useState } from "react";
import { GRADES, ageGroupForGrade } from "@hss/shared";
import { Plus, Upload } from "lucide-react";
import { useApp } from "@/lib/store";
import { OUR_STUDENTS } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, PageHeader, Select, Table } from "@/components/ui/misc";
import { useHouseName } from "@/components/ui/house";
import { initials } from "@/lib/utils";
import { StudentDialog } from "@/components/students/student-dialog";
import { ImportDialog } from "@/components/students/import-dialog";

export function StudentsView() {
  const houseName = useHouseName()(useApp().houseId);
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState("all");
  const [gender, setGender] = useState("all");
  const [dialog, setDialog] = useState<"add" | "import" | null>(null);

  const rows = OUR_STUDENTS.filter(
    (s) =>
      (grade === "all" || s.grade === grade) &&
      (gender === "all" || s.gender === gender) &&
      (q === "" || s.fullName.toLowerCase().includes(q.toLowerCase()) || s.admissionNo.includes(q)),
  );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "School" }, { label: "Students" }]}
        title="Students"
        subtitle={`${OUR_STUDENTS.length} ${houseName} students taking part in the sports meet`}
        actions={
          <>
            <Button onClick={() => setDialog("import")}><Upload className="size-4" /> Add many from Excel</Button>
            <Button variant="primary" onClick={() => setDialog("add")}><Plus className="size-4" /> Add student</Button>
          </>
        }
      />
      <Card>
        <div className="flex flex-wrap gap-2 border-b border-border p-4">
          <Input placeholder="Search name or admission no…" value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
          <Select value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="all">All grades</option>
            {GRADES.map((g) => <option key={g} value={g}>{g.length > 2 ? g : `Grade ${g}`}</option>)}
          </Select>
          <Select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="all">Boys & girls</option>
            <option value="boys">Boys</option>
            <option value="girls">Girls</option>
          </Select>
          <span className="ml-auto self-center text-sm text-fg-muted">{rows.length} students</span>
        </div>
        <Table>
          <thead><tr><th>Student</th><th>Admission no.</th><th>Grade</th><th>Age group</th><th>Gender</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link href={`/students/${s.id}`} className="flex items-center gap-3 font-medium text-fg hover:text-accent">
                    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-fg-muted">{initials(s.fullName)}</span>
                    {s.fullName}
                  </Link>
                </td>
                <td className="text-fg-muted tabular-nums">{s.admissionNo}</td>
                <td className="text-fg-muted">{s.grade.length > 2 ? s.grade : `Grade ${s.grade}`}</td>
                <td className="text-fg-muted">{ageGroupForGrade(s.grade)}</td>
                <td className="text-fg-muted capitalize">{s.gender === "boys" ? "Boy" : "Girl"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-fg-muted">No students match these filters.</p>}
      </Card>
      {dialog === "add" && <StudentDialog onClose={() => setDialog(null)} />}
      {dialog === "import" && <ImportDialog onClose={() => setDialog(null)} />}
    </>
  );
}
