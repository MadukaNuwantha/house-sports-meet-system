"use client";

import { useState } from "react";
import { Check, Copy, Pencil, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { CAPTAIN_POSITIONS, ROLE_LABEL, roleTitle, type Account, type AccountRole } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, Field } from "@/components/ui/dialog";
import { EmptyState, Input, PageHeader, Select, Table } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { ApiFailure } from "@/lib/api";
import { DEMO } from "@/lib/mode";
import { useUsers } from "@/lib/use-users";
import { initials } from "@/lib/utils";

const fmt = (d?: string) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "–");
const ROLES = Object.keys(ROLE_LABEL) as AccountRole[];

/** The house in-charge manages who can sign in: teachers, student captains and co-in-charges. */
export function UsersView() {
  const { isInCharge, account: me, profile } = useApp();
  const users = useUsers();
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editing, setEditing] = useState<Account | "new" | null>(null);
  const [removing, setRemoving] = useState<Account | null>(null);
  const [shareWith, setShareWith] = useState<string | null>(null);

  if (!isInCharge)
    return (
      <>
        <PageHeader crumbs={[{ label: "Users" }]} title="Users" />
        <Card>
          <EmptyState icon={<ShieldAlert className="size-5" />} title="House in-charge only">
            Only the house in-charge can add or remove people.
          </EmptyState>
        </Card>
      </>
    );

  const rows = users.list.filter(
    (a) => (roleFilter === "all" || a.role === roleFilter) && (q === "" || a.name.toLowerCase().includes(q.toLowerCase()) || a.email.includes(q.toLowerCase())),
  );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Users" }]}
        title="Users"
        subtitle={`Teachers and student captains who help run ${profile.houseName}. Add their Gmail address, then send them the link.`}
        actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus className="size-4" /> Add person</Button>}
      />
      <Card>
        <div className="flex flex-wrap gap-2 border-b border-border p-4">
          <Input placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} className="w-60" />
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </Select>
          <span className="ml-auto self-center text-sm text-fg-muted">{rows.length} people</span>
        </div>
        <Table>
          <thead><tr><th>Name</th><th>Role</th><th>Status</th><th className="hidden lg:table-cell">Last sign-in</th><th className="hidden xl:table-cell">Added by</th><th></th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-fg-muted">{initials(a.name)}</span>
                    <div className="min-w-0">
                      <p className="font-medium text-fg">{a.name}{a.id === me.id && <span className="ml-1.5 text-xs font-normal text-fg-muted">(you)</span>}</p>
                      <p className="truncate text-xs text-fg-muted">{a.email}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap text-fg">{roleTitle(a)}</td>
                <td className="whitespace-nowrap">{a.status === "active" ? <Badge tone="success">Active</Badge> : <Badge tone="warning">Not signed in yet</Badge>}</td>
                <td className="hidden whitespace-nowrap text-fg-muted lg:table-cell">{fmt(a.lastSignIn)}</td>
                <td className="hidden text-fg-muted xl:table-cell">{a.addedBy}</td>
                <td className="text-right whitespace-nowrap">
                  {a.id !== me.id && (
                    <>
                      {a.status === "invited" && (
                        <Button variant="ghost" className="h-11 sm:h-8 px-2.5" onClick={() => setShareWith(a.name)}><Copy className="size-4" /> Link</Button>
                      )}
                      <Button variant="ghost" className="h-11 sm:h-8 px-2.5" aria-label={`Edit ${a.name}`} onClick={() => setEditing(a)}><Pencil className="size-4" /> Edit</Button>
                      <Button variant="ghost" className="h-11 sm:h-8 px-2.5 hover:text-red-600" aria-label={`Remove ${a.name}`} onClick={() => setRemoving(a)}><Trash2 className="size-4" /> Remove</Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {users.loading && <p className="px-5 py-10 text-center text-sm text-fg-muted">Loading…</p>}
        {users.loadError && <p role="alert" className="px-5 py-10 text-center text-sm text-red-600">{users.loadError}</p>}
        {!users.loading && !users.loadError && rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-fg-muted">No one matches these filters.</p>}
      </Card>

      {editing && (
        <UserDialog
          user={editing === "new" ? undefined : editing}
          users={users}
          onClose={() => setEditing(null)}
          onAdded={(name) => { setEditing(null); setShareWith(name); }}
        />
      )}
      {removing && <RemoveDialog user={removing} users={users} onClose={() => setRemoving(null)} />}
      {shareWith && <ShareLinkDialog name={shareWith} onClose={() => setShareWith(null)} />}
    </>
  );
}

type UsersApi = ReturnType<typeof useUsers>;

function UserDialog({ user, users, onClose, onAdded }: { user?: Account; users: UsersApi; onClose: () => void; onAdded: (name: string) => void }) {
  const toast = useToast();
  const [serverError, setServerError] = useState<{ code: string; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<AccountRole | "">(user?.role ?? "house_teacher");
  const [position, setPosition] = useState(user?.position ?? "");
  const [touched, setTouched] = useState(false);
  const errors = {
    name: !name.trim() ? "Enter their name." : null,
    email: !email.trim() ? "Enter their Gmail address." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "That doesn't look like an email address." : null,
    role: !role ? "Choose a role." : null,
    position: role === "student_captain" && !position ? "Choose their position." : null,
  };
  const err = (k: keyof typeof errors) => (touched ? errors[k] : null) ?? (k === "email" && serverError?.code === "email_taken" ? serverError.message : null);
  const notGmail = !errors.email && !/@(gmail|googlemail)\.com$/i.test(email.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setServerError(null);
    if (Object.values(errors).some(Boolean)) return;
    const pos = role === "student_captain" ? position : null;
    setSaving(true);
    try {
      if (user) {
        await users.update(user.id, { name: name.trim(), role: role as AccountRole, position: pos });
        toast(`${name.trim()} updated`, DEMO ? undefined : "");
        onClose();
      } else {
        await users.create({ name: name.trim(), email: email.trim(), role: role as AccountRole, ...(pos ? { position: pos } : {}) });
        onAdded(name.trim());
      }
    } catch (err) {
      setServerError(err instanceof ApiFailure ? err : { code: "error", message: "Couldn't save. Try again." });
      setSaving(false);
    }
  }

  return (
    <Dialog
      title={user ? `Edit ${user.name}` : "Add person"}
      description="They'll sign in with this Google account. No password needed."
      onClose={onClose}
      onSubmit={submit}
      footer={<><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary" disabled={saving}>{user ? "Save changes" : "Add"}</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={err("name")} className="sm:col-span-2">
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mr. K. Fernando" className="w-full" />
        </Field>
        <Field label="Gmail address" error={err("email")} hint={notGmail && email ? "Not a Gmail address. It must be a Google account to sign in." : undefined} className="sm:col-span-2">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" className="w-full" readOnly={!!user && !DEMO} />
        </Field>
        <Field label="Role" error={err("role")}>
          <Select value={role} onChange={(e) => setRole(e.target.value as AccountRole)} className="w-full">
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </Select>
        </Field>
        {role === "student_captain" ? (
          <Field label="Position" error={err("position")}>
            <Select value={position} onChange={(e) => setPosition(e.target.value)} className="w-full">
              <option value="">Select position…</option>
              {CAPTAIN_POSITIONS.map((p) => <option key={p}>{p}</option>)}
            </Select>
          </Field>
        ) : (
          <p className="self-end pb-2 text-xs text-fg-muted">
            {role === "house_incharge" ? "Can do everything, including adding people and changing settings." : "Can manage students, entries and results."}
          </p>
        )}
      </div>
      {serverError && serverError.code !== "email_taken" && <p role="alert" className="mt-4 text-sm text-red-600">{serverError.message}</p>}
      {role === "student_captain" && (
        <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-fg-muted">Captains can add students picked at selections and enter them into events. Their entries wait for approval from a teacher.</p>
      )}
    </Dialog>
  );
}

function RemoveDialog({ user, users, onClose }: { user: Account; users: UsersApi; onClose: () => void }) {
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog
      size="sm"
      title={`Remove ${user.name}?`}
      onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" className="bg-red-600 text-white" onClick={async () => { try { await users.remove(user.id); toast(`${user.name} removed`, DEMO ? undefined : ""); onClose(); } catch (e) { setError(e instanceof Error ? e.message : "Couldn't remove. Try again."); } }}>Remove access</Button></>}
    >
      <p className="text-sm text-fg-muted">
        <span className="font-medium text-fg">{user.email}</span> won&apos;t be able to sign in any more. Anything they recorded stays in the system.
      </p>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    </Dialog>
  );
}

function ShareLinkDialog({ name, onClose }: { name: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window !== "undefined" ? `${window.location.origin}/login` : "/login";
  return (
    <Dialog
      size="sm"
      title={`Send ${name} the sign-in link`}
      description="Share this by WhatsApp, SMS or email. They'll click “Sign in with Google” with the Gmail you added."
      onClose={onClose}
      footer={<Button variant="primary" onClick={onClose}>Done</Button>}
    >
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`Hi ${name}, sign in to the house sports site here with your Gmail: ${link}`)}`}
        target="_blank"
        rel="noreferrer"
        className="mb-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg hover:opacity-90"
      >
        Send on WhatsApp
      </a>
      <div className="flex gap-2">
        <Input readOnly value={link} className="flex-1 font-mono text-xs" onFocus={(e) => e.target.select()} />
        <Button onClick={() => { navigator.clipboard?.writeText(link).catch(() => {}); setCopied(true); }}>
          {copied ? <><Check className="size-4 text-emerald-600" /> Copied</> : <><Copy className="size-4" /> Copy</>}
        </Button>
      </div>
      {DEMO && <p className="mt-3 text-xs text-fg-muted">Preview only: {name} hasn&apos;t actually been added yet.</p>}
    </Dialog>
  );
}
