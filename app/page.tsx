"use client";

import { useEffect, useMemo, useState } from "react";
import { todayISO, parseDurationToSec } from "@/src/lib/date";
import { RunRow, RunType, Fatigue, computePaceSecPerKm, isPlausiblePace } from "@/src/domain/run";
import Dashboard from "@/src/ui/Dashboard";
import RunForm from "@/src/ui/RunForm";
import RunList from "@/src/ui/RunList";

async function apiListRuns(): Promise<RunRow[]> {
  const res = await fetch("/api/runs", { cache: "no-store" });
  const json = await res.json();
  if (!json?.ok) throw new Error(json?.error || "Error loading runs");
  return json.data as RunRow[];
}

async function apiCreateRun(payload: any): Promise<RunRow> {
  const res = await fetch("/api/runs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!json?.ok) throw new Error(json?.error || "Error creating run");
  return json.data as RunRow;
}

async function apiDeleteRun(id: string): Promise<void> {
  const res = await fetch(`/api/runs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  const json = await res.json().catch(() => ({ ok: res.ok }));
  if (!res.ok || json?.ok === false) throw new Error(json?.error || "Error deleting run");
}

export default function Page() {
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form state (mínimo)
  const [dateISO, setDateISO] = useState(todayISO());
  const [type, setType] = useState<RunType>("Easy");
  const [distanceKm, setDistanceKm] = useState("5");
  const [durationInput, setDurationInput] = useState("30");
  const [fatigue, setFatigue] = useState<Fatigue>(3);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setLoading(true);
    apiListRuns()
      .then(setRuns)
      .catch((e) => setError(e?.message || "Error"))
      .finally(() => setLoading(false));
  }, []);

  const weekTotalDP = useMemo(() => {
    // mínimo: solo suma últimos 7 días por simplicidad (luego metes startOfWeek)
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - 6);
    const cutoffISO = cutoff.toISOString().slice(0, 10);
    return runs.filter(r => r.dateISO >= cutoffISO).reduce((a, r) => a + r.dp, 0);
  }, [runs]);

  async function onCreate() {
    setError("");
    const dist = Number(distanceKm);
    const dur = parseDurationToSec(durationInput);

    if (!Number.isFinite(dist) || dist <= 0) return setError("Distancia inválida");
    if (!dur) return setError("Duración inválida (usa 30, 28:15 o 1:45:00)");
    if (!isPlausiblePace(computePaceSecPerKm(dist, dur))) {
      return setError("Ritmo fuera de rango (entre 2:30 y 20:00 min/km). Revisa distancia y duración.");
    }

    const payload = {
      dateISO,
      type,
      distanceKm: dist,
      durationSec: dur,
      fatigue,
      notes: notes.trim() || null,
    };

    try {
      const created = await apiCreateRun(payload);
      setRuns(prev => [created, ...prev].sort((a, b) => b.dateISO.localeCompare(a.dateISO)));
      setNotes("");
      setDistanceKm("5");
      setDurationInput("30");
      setFatigue(3);
      setType("Easy");
      setDateISO(todayISO());
    } catch (e: any) {
      setError(e?.message || "Error creando run");
    }
  }

  async function onDelete(id: string) {
    if (!confirm("¿Eliminar este entreno?")) return;
    setError("");
    try {
      await apiDeleteRun(id);
      setRuns(prev => prev.filter(r => r.id !== id));
    } catch (e: any) {
      setError(e?.message || "Error eliminando run");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0b0f19", color: "white", padding: 18 }}>
      <div style={{ maxWidth: 980, margin: "0 auto", display: "grid", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
          <div style={{ fontSize: 20, fontWeight: 900 }}>Apex Running</div>
          <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
            {loading && <div style={{ opacity: 0.75, fontSize: 13 }}>Cargando…</div>}
            <form action="/auth/signout" method="post">
              <button type="submit" style={{ background: "none", border: "none", color: "white", opacity: 0.7, fontSize: 13, cursor: "pointer" }}>
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>

        {error && (
          <div style={{ padding: 12, borderRadius: 12, background: "rgba(244,63,94,0.15)", border: "1px solid rgba(244,63,94,0.25)" }}>
            {error}
          </div>
        )}

        <Dashboard runs={runs} weekTotalDP={weekTotalDP} />

        <RunForm
          dateISO={dateISO} setDateISO={setDateISO}
          type={type} setType={setType}
          distanceKm={distanceKm} setDistanceKm={setDistanceKm}
          durationInput={durationInput} setDurationInput={setDurationInput}
          fatigue={fatigue} setFatigue={setFatigue}
          notes={notes} setNotes={setNotes}
          onCreate={onCreate}
        />

        <RunList runs={runs} onDelete={onDelete} />
      </div>
    </div>
  );
}
