"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useState } from "react";

type ActionState = {
  run: (payload: Record<string, unknown>) => Promise<boolean>;
  pending: boolean;
  error: string;
  clearError: () => void;
};

const ActionContext = createContext<ActionState | null>(null);

/** One place for every console write: posts, surfaces the error, refreshes. */
export function ActionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (payload: Record<string, unknown>) => {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body.error || "تعذر تنفيذ الإجراء.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("تعذر الاتصال بالخادم.");
      return false;
    } finally {
      setPending(false);
    }
  }, [router]);

  return (
    <ActionContext.Provider value={{ run, pending, error, clearError: () => setError("") }}>
      {children}
    </ActionContext.Provider>
  );
}

export function useAction(): ActionState {
  const context = useContext(ActionContext);
  if (!context) throw new Error("useAction must be used inside ActionProvider");
  return context;
}

export function ActionError() {
  const { error, clearError } = useAction();
  if (!error) return null;
  return (
    <p className="admin-action-error" role="alert" onClick={clearError}>{error}</p>
  );
}
