"use client";
import { useEffect, useState } from "react";
import { computeDP, computePaceSecPerKm, Fatigue, isPlausiblePace, RunInput, RunType } from "@/src/domain/run";
import { formatPace, parseDurationToSec, todayISO } from "@/src/lib/date";
import { FATIGUE_LABEL, RUN_TYPE_LABEL, RUN_TYPE_ORDER } from "./labels";

const input =
  "w-full min-w-0 rounded-xl bg-surface-2 px-3.5 py-3 text-white ring-1 ring-line outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-accent";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400";

export default function RunForm({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (run: RunInput) => Promise<void>;
}) {
  const [dateISO, setDateISO] = useState(todayISO());
  const [type, setType] = useState<RunType>("Easy");
  const [distanceKm, setDistanceKm] = useState("");
  const [durationInput, setDurationInput] = useState("");
  const [fatigue, setFatigue] = useState<Fatigue>(3);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const dist = Number(distanceKm.replace(",", "."));
  const dur = parseDurationToSec(durationInput);
  const pace = dist > 0 && dur ? computePaceSecPerKm(dist, dur) : 0;
  const previewDP = dur ? computeDP(type, dur) : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!Number.isFinite(dist) || dist <= 0) return setError("Distancia inválida");
    if (!dur) return setError("Duración inválida (usa 30, 28:15 o 1:45:00)");
    if (!isPlausiblePace(pace)) return setError("Ritmo fuera de rango (entre 2:30 y 20:00 min/km). Revisa distancia y duración.");

    setSaving(true);
    try {
      await onSubmit({ dateISO, type, distanceKm: dist, durationSec: dur, fatigue, notes: notes.trim() || null });
      setDistanceKm("");
      setDurationInput("");
      setNotes("");
      setFatigue(3);
      setType("Easy");
      setDateISO(todayISO());
      onClose();
    } catch (err) {
      setError((err as Error).message || "Error guardando");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="run-form-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <form
        onSubmit={submit}
        className="pb-safe relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface ring-1 ring-line sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 bg-surface px-5 pt-3 pb-3">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />
          <div className="flex items-center justify-between">
            <h2 id="run-form-title" className="text-lg font-black">Registrar entreno</h2>
            <button type="button" onClick={onClose} className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-400 active:bg-white/5">
              Cerrar
            </button>
          </div>
        </div>

        <div className="grid gap-5 px-5 pb-5">
          <div>
            <span className={label}>Tipo</span>
            <div className="flex flex-wrap gap-2">
              {RUN_TYPE_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  aria-pressed={type === t}
                  className={`rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition ${
                    type === t ? "bg-accent text-black ring-accent" : "bg-surface-2 text-slate-300 ring-line"
                  }`}
                >
                  {RUN_TYPE_LABEL[t]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={label}>Distancia (km)</span>
              <input value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} inputMode="decimal" placeholder="5" className={input} />
            </label>
            <label className="block">
              <span className={label}>Duración</span>
              <input value={durationInput} onChange={(e) => setDurationInput(e.target.value)} inputMode="numeric" placeholder="28:15" className={input} />
            </label>
          </div>
          <p className="-mt-3 text-xs text-slate-500">Duración en minutos, m:ss o h:mm:ss.</p>

          <div>
            <span className={label}>¿Cómo terminaste?</span>
            <div className="grid grid-cols-5 gap-1.5">
              {([1, 2, 3, 4, 5] as Fatigue[]).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setFatigue(n)}
                  aria-pressed={fatigue === n}
                  className={`rounded-xl py-2.5 ring-1 transition ${
                    fatigue === n ? "bg-white text-black ring-white" : "bg-surface-2 text-slate-300 ring-line"
                  }`}
                >
                  <div className="text-base font-black">{n}</div>
                  <div className="text-[10px] font-semibold leading-tight">{FATIGUE_LABEL[n]}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={label}>Fecha</span>
              <input type="date" value={dateISO} max={todayISO()} onChange={(e) => setDateISO(e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className={label}>Notas</span>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Opcional" maxLength={500} className={input} />
            </label>
          </div>

          {error && <div className="rounded-xl bg-rose-500/15 px-3.5 py-3 text-sm text-rose-200 ring-1 ring-rose-500/30">{error}</div>}

          <div className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3 ring-1 ring-line">
            <div className="text-sm text-slate-400">
              Ritmo <span className="font-semibold text-white tabular-nums">{pace ? formatPace(pace) : "—"}</span>
            </div>
            <div className="text-sm text-slate-400">
              Suma <span className="text-lg font-black text-accent tabular-nums">+{previewDP}</span> DP
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-2xl bg-gradient-to-r from-accent to-accent-2 py-4 text-base font-black text-black shadow-lg shadow-accent/20 transition active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? "Guardando…" : "Guardar entreno"}
          </button>
        </div>
      </form>
    </div>
  );
}
