"use client";

import { LogOut } from "lucide-react";
import { useApp } from "@/lib/store";
import { roleTitle } from "@/lib/mock-data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { HouseBadge } from "@/components/ui/house";
import { initials } from "@/lib/utils";

const ACCESS = {
  house_incharge: "Can do everything for the house: schedule, events, results, users and settings.",
  house_teacher: "Can manage the house's students, entries and results, and approve captains' entries.",
  student_captain: "Can add students picked at selections and enter them into events. Entries go to the house in-charge for approval.",
} as const;

export function ProfileView() {
  const { user, account, houseId, signOut } = useApp();
  return (
    <>
      <PageHeader crumbs={[{ label: "My profile" }]} title="My profile" />
      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardBody className="pt-6">
            <div className="flex items-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-xl font-semibold text-accent">{initials(user.name)}</span>
              <div>
                <p className="text-lg font-semibold text-fg">{user.name}</p>
                <p className="text-sm text-fg-muted">{roleTitle(account)}</p>
                <HouseBadge id={houseId} className="mt-1" />
              </div>
            </div>
            <p className="mt-5 text-sm text-fg-muted">{ACCESS[account.role]}</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Sign-in" />
          <CardBody className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-fg">Google account</p>
              <p className="text-sm text-fg-muted">{user.email}</p>
              <p className="mt-1 text-xs text-fg-subtle">There&apos;s no password to remember. To use a different Gmail address, ask {account.role === "house_incharge" ? "another house in-charge" : "your house in-charge"} to change it.</p>
            </div>
            <Button variant="outline" className="text-red-600" onClick={() => void signOut()}><LogOut className="size-4" /> Log out</Button>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
