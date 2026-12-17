"use client";
import { RunRow } from "@/src/domain/run";
import { lastNDaysISO } from "@/src/lib/date";

const DAY_LETTER = ["D", "L", "M", "M", "J", "V", "S"];

export default function Dashboard({ runs }: { runs: RunRow[] }) {
  const days = lastNDaysISO(7);
  const weekRuns = runs.filter((r) => r.dateISO >= days[0]);

  const seasonDP = runs.reduce((a, r) => a + r.dp, 0);
  const weekDP = weekRuns.reduce((a, r) => a + r.dp, 0);
  const weekKm = weekRuns.reduce((a, r) => a + r.distanceKm, 0);

  const perDay = days.map((iso) => ({
    iso,
    dp: weekRuns.filter((r) => r.dateISO === iso).reduce((a, r) => a + r.dp, 0),
    letter: DAY_LETTER[new Date(iso + "T12:00:00").getDay()],
  }));
  const maxDay = Math.max(40, ...perDay.map((d) => d.dp));

  return (
    <section className="relative overflow-hidden rounded-3xl bg-surface p-5 ring-1 ring-line">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative">
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">Temporada</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-5xl font-black tabular-nums tracking-tight">{seasonDP}</span>
          <span className="text-sm font-bold text-accent">DP</span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat label="DP 7 días" value={weekDP} />
          <Stat label="Km 7 días" value={Math.round(weekKm * 10) / 10} />
          <Stat label="Sesiones" value={weekRuns.length} />
        </div>

        <div className="mt-5 flex h-24 items-end gap-2" aria-label="DP por día, últimos 7 días">
          {perDay.map((d, i) => (
            <div key={d.iso} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-16 w-full items-end">
                <div
                  className={`w-full rounded-md ${d.dp ? "bg-gradient-to-t from-accent-2 to-accent" : "bg-white/5"}`}
                  style={{ height: d.dp ? `${Math.max(12, (d.dp / maxDay) * 100)}%` : "6px" }}
                  title={`${d.dp} DP`}
                />
              </div>
              <span className={`text-[11px] font-semibold ${i === 6 ? "text-white" : "text-slate-500"}`}>{d.letter}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-3 py-2.5 ring-1 ring-line">
      <div className="text-xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] font-medium text-slate-400">{label}</div>
    </div>
  );
}
