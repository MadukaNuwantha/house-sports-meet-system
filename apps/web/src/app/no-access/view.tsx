"use client";

import { useSearchParams } from "next/navigation";
import { ShieldX } from "lucide-react";
import { useApp } from "@/lib/store";
import { ButtonLink } from "@/components/ui/button";
import { SchoolLogo } from "@/components/ui/school-logo";

export function NoAccessView() {
  const { profile } = useApp();
  const email = useSearchParams().get("email") || "someone.else@gmail.com";
  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mb-6 flex justify-center"><SchoolLogo size={48} /></div>
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10"><ShieldX className="size-6" /></span>
        <h1 className="text-lg font-semibold text-fg">This account doesn&apos;t have access</h1>
        <p className="mt-2 text-sm text-fg-muted">
          <span className="font-medium text-fg">{email}</span> hasn&apos;t been added to {profile.houseName} House&apos;s sports system.
        </p>
        <p className="mt-3 text-sm text-fg-muted">Ask your house in-charge to add this Gmail address, then try again.</p>
        <ButtonLink href="/login" variant="primary" className="mt-6 w-full">Try a different account</ButtonLink>
      </div>
    </div>
  );
}
