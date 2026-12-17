"use client";

import { useCallback, useEffect, useState } from "react";
import { RunInput, RunRow } from "@/src/domain/run";
import Dashboard from "@/src/ui/Dashboard";
import RunForm from "@/src/ui/RunForm";
import RunList from "@/src/ui/RunList";
import Logo from "@/src/ui/Logo";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

async function api<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, { cache: "no-store", ...init });
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Sesión expirada");
  }
  const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
  if (!res.ok || !json || !json.ok) throw new Error((json && !json.ok && json.error) || "Error de red");
  return json.data;
}

const byDateDesc = (a: RunRow, b: RunRow) => b.dateISO.localeCompare(a.dateISO) || b.createdAt.localeCompare(a.createdAt);

export default function Page() {
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    api<RunRow[]>("/api/runs")
      .then(setRuns)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function onCreate(run: RunInput) {
    const created = await api<RunRow>("/api/runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(run),
    });
    setRuns((prev) => [created, ...prev].sort(byDateDesc));
  }

  async function onDelete(id: string) {
    if (!confirm("¿Eliminar este entreno?")) return;
    setError("");
    try {
      await api<undefined>(`/api/runs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setRuns((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const closeForm = useCallback(() => setFormOpen(false), []);

  return (
    <div className="min-h-dvh">
      <header className="pt-safe sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <Logo className="h-8 w-8" />
            <span className="text-lg font-black tracking-tight">Apex Running</span>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-400 active:bg-white/5">
              Salir
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto grid max-w-xl gap-6 px-4 pt-4 pb-32">
        {error && <div className="rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-500/30">{error}</div>}

        {loading ? (
          <div className="grid gap-4" aria-busy="true">
            <div className="h-64 animate-pulse rounded-3xl bg-surface" />
            <div className="h-28 animate-pulse rounded-2xl bg-surface" />
            <div className="h-28 animate-pulse rounded-2xl bg-surface" />
          </div>
        ) : (
          <>
            <Dashboard runs={runs} />
            <RunList runs={runs} onDelete={onDelete} />
          </>
        )}
      </main>

      <button
        onClick={() => setFormOpen(true)}
        className="bottom-safe fixed left-1/2 z-40 flex whitespace-nowrap -translate-x-1/2 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-6 py-4 text-base font-black text-black shadow-xl shadow-accent/30 transition active:scale-95"
      >
        <span className="text-xl leading-none">+</span> Registrar entreno
      </button>

      <RunForm open={formOpen} onClose={closeForm} onSubmit={onCreate} />
    </div>
  );
}
