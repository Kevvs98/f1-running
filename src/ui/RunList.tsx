"use client";
import { RunRow } from "@/src/domain/run";
import { formatDateShort, formatDuration, formatPace } from "@/src/lib/date";
import { FATIGUE_LABEL, RUN_TYPE_CHIP, RUN_TYPE_LABEL } from "./labels";

export default function RunList({ runs, onDelete }: { runs: RunRow[]; onDelete: (id: string) => void }) {
  return (
    <section>
      <h2 className="mb-3 px-1 text-sm font-bold uppercase tracking-widest text-slate-400">Entrenos</h2>

      {runs.length ? (
        <ul className="grid gap-2.5">
          {runs.slice(0, 50).map((r) => (
            <li key={r.id} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${RUN_TYPE_CHIP[r.type]}`}>
                      {RUN_TYPE_LABEL[r.type]}
                    </span>
                    <span className="text-xs text-slate-400">{formatDateShort(r.dateISO)}</span>
                  </div>
                  <div className="mt-2 text-lg font-bold tabular-nums">
                    {r.distanceKm} km <span className="text-slate-500">·</span> {formatDuration(r.durationSec)}
                  </div>
                  <div className="text-sm text-slate-400 tabular-nums">
                    {formatPace(r.paceSecPerKm)} · {FATIGUE_LABEL[r.fatigue]}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-black tabular-nums text-accent">+{r.dp}</div>
                  <div className="text-[11px] font-semibold text-slate-500">DP</div>
                </div>
              </div>

              {r.notes && <p className="mt-2 text-sm text-slate-300">{r.notes}</p>}

              <div className="mt-2 flex justify-end">
                <button
                  onClick={() => onDelete(r.id)}
                  className="-mr-2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 active:bg-white/5 active:text-rose-400"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <div className="text-base font-bold">Arranca tu temporada</div>
          <p className="mt-1 text-sm text-slate-400">Registra tu primer entreno con el botón de abajo.</p>
        </div>
      )}
    </section>
  );
}
