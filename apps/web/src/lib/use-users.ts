"use client";

import { useCallback, useEffect, useState } from "react";
import type { CreateUserInput, UpdateUserInput, UserDto } from "@hss/shared";
import { api } from "./api";
import { ACCOUNTS, type Account } from "./mock-data";
import { DEMO } from "./mode";

const toAccount = (u: UserDto): Account => ({
  id: String(u.id),
  name: u.name,
  email: u.email,
  role: u.role,
  position: u.position ?? undefined,
  status: u.status === "invited" ? "invited" : "active",
  lastSignIn: u.lastSignIn ?? undefined,
  addedBy: u.addedBy ?? "System setup",
});

/** The people who can sign in. Demo mode uses the demo accounts and saves nothing; real mode uses the API. */
export function useUsers() {
  const [list, setList] = useState<Account[]>(DEMO ? ACCOUNTS : []);
  const [loading, setLoading] = useState(!DEMO);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (DEMO) return;
    try {
      const rows = await api<UserDto[]>("/users");
      setList(rows.filter((u) => u.status !== "disabled").map(toAccount));
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Couldn't load people.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the list from the server once
    void refresh();
  }, [refresh]);

  return {
    list,
    loading,
    loadError,
    async create(input: CreateUserInput) {
      if (!DEMO) {
        await api("/users", { method: "POST", body: input });
        await refresh();
      }
    },
    async update(id: string, input: UpdateUserInput) {
      if (!DEMO) {
        await api(`/users/${id}`, { method: "PATCH", body: input });
        await refresh();
      }
    },
    async remove(id: string) {
      if (!DEMO) {
        await api(`/users/${id}`, { method: "DELETE" });
        await refresh();
      }
    },
  };
}
