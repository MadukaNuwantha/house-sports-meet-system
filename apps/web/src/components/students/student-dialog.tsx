"use client";

import { useState } from "react";
import { GRADES, ageGroupForGrade, type Grade, type Student } from "@hss/shared";
import { useHouseName } from "@/components/ui/house";
import { Dialog, Field } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { useApp } from "@/lib/store";

const gradeLabel = (g: string) => (g.length > 2 ? g : `Grade ${g}`);

/** Add or edit a competitor. UI only: validates, then closes with a preview notice. */
export function StudentDialog({ student, onClose }: { student?: Student; onClose: () => void }) {
  const houseName = useHouseName()(useApp().houseId);
  const toast = useToast();
  const [name, setName] = useState(student?.fullName ?? "");
  const [adm, setAdm] = useState(student?.admissionNo ?? "");
  const [gender, setGender] = useState(student?.gender ?? "");
  const [grade, setGrade] = useState<string>(student?.grade ?? "");
  const [touched, setTouched] = useState(false);

  const errors = {
    name: !name.trim() ? "Enter the student's full name." : null,
    adm: !adm.trim() ? "Enter the admission number." : !/^\d+$/.test(adm.trim()) ? "Use numbers only." : null,
    gender: !gender ? "Choose boy or girl." : null,
    grade: !grade ? "Choose a grade." : null,
  };
  const show = (k: keyof typeof errors) => (touched ? errors[k] : null);
  const ageGroup = grade ? ageGroupForGrade(grade as Grade) : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    toast(student ? `${name.trim()} updated` : `${name.trim()} added`);
    onClose();
  }

  return (
    <Dialog
      title={student ? "Edit student" : "Add student"}
      description={`Adds them to ${houseName}. Only add students who take part in the sports meet.`}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{student ? "Save changes" : "Add student"}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={show("name")} className="sm:col-span-2">
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kavindu Perera" className="w-full" />
        </Field>
        <Field label="Admission number" error={show("adm")}>
          <Input value={adm} onChange={(e) => setAdm(e.target.value)} inputMode="numeric" placeholder="e.g. 14523" className="w-full" />
        </Field>
        <Field label="Gender" error={show("gender")}>
          <div className="flex h-9 items-center gap-4">
            {[["boys", "Boy"], ["girls", "Girl"]].map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 text-fg">
                <input type="radio" name="gender" value={v} checked={gender === v} onChange={() => setGender(v as Student["gender"])} className="accent-[var(--accent)]" />
                {l}
              </label>
            ))}
          </div>
        </Field>
        <Field label="Grade" error={show("grade")} hint={ageGroup ? `Competes in ${ageGroup}` : undefined}>
          <Select value={grade} onChange={(e) => setGrade(e.target.value)} className="w-full">
            <option value="">Select grade…</option>
            {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
          </Select>
        </Field>
      </div>
    </Dialog>
  );
}
