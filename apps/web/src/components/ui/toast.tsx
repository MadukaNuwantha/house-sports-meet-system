"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CircleCheck } from "lucide-react";

const ToastContext = createContext<(message: string, note?: string) => void>(() => {});

/** Small confirmation message. While we're UI-only, it tells the user nothing was saved. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; note: string; id: number } | null>(null);
  const show = useCallback((text: string, note = "Preview only, not saved yet.") => {
    const id = Date.now();
    setMsg({ text, note, id });
    setTimeout(() => setMsg((m) => (m?.id === id ? null : m)), 3500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {msg && (
        <div role="status" className="fixed right-4 bottom-4 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-lg">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-500" />
          <div>
            <p className="text-sm font-medium text-fg">{msg.text}</p>
            {msg.note && <p className="text-xs text-fg-muted">{msg.note}</p>}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
