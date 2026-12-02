"use client";

import { useEffect, useRef, useState } from "react";
import { DEV_LOGIN, GOOGLE_CLIENT_ID } from "@/lib/mode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/misc";

interface GoogleId {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const GIS = "https://accounts.google.com/gsi/client";

/**
 * Real sign-in. Google only hands out the ID token through its own button (renderButton),
 * so on this path the button is Google's, not our custom one.
 * `onToken` receives the ID token (or "dev:email" in the development box) and the email, if known.
 */
export function RealSignIn({ onToken, busy }: { onToken: (token: string, email?: string) => void; busy: boolean }) {
  const slot = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  const [devEmail, setDevEmail] = useState("");

  useEffect(() => {
    callback.current = onToken;
  });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !slot.current) return;
    const el = slot.current;
    const start = () => {
      const id = window.google?.accounts.id;
      if (!id) return;
      id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential }) => {
          let email: string | undefined;
          try {
            email = JSON.parse(atob(credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).email;
          } catch {}
          callback.current(credential, email);
        },
      });
      id.renderButton(el, { theme: "outline", size: "large", text: "signin_with", shape: "rectangular", width: Math.min(300, Math.max(200, el.clientWidth)) });
    };
    if (window.google) start();
    else {
      let s = document.querySelector<HTMLScriptElement>(`script[src="${GIS}"]`);
      if (!s) {
        s = document.createElement("script");
        s.src = GIS;
        s.async = true;
        document.head.appendChild(s);
      }
      s.addEventListener("load", start);
      return () => s.removeEventListener("load", start);
    }
  }, []);

  if (!GOOGLE_CLIENT_ID && !DEV_LOGIN)
    return <p className="rounded-lg bg-muted p-3 text-sm text-fg-muted">Sign-in isn&apos;t set up yet. Ask the person who installed the system.</p>;

  return (
    <div className="space-y-4">
      {GOOGLE_CLIENT_ID && <div ref={slot} className={busy ? "pointer-events-none opacity-60" : ""} />}
      {DEV_LOGIN && (
        <form
          className="space-y-2 rounded-lg border border-dashed border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (devEmail.trim()) onToken(`dev:${devEmail.trim()}`, devEmail.trim());
          }}
        >
          <label className="block text-xs text-fg-muted" htmlFor="dev-email">Development sign-in (no Google needed)</label>
          <Input id="dev-email" type="email" value={devEmail} onChange={(e) => setDevEmail(e.target.value)} placeholder="name@gmail.com" className="w-full" />
          <Button type="submit" className="w-full" disabled={busy || !devEmail.trim()}>Sign in</Button>
        </form>
      )}
    </div>
  );
}
