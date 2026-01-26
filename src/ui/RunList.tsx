"use client";
import { RunRow } from "@/src/domain/run";
import { formatDuration, formatPace } from "@/src/lib/date";

const card: React.CSSProperties = {
  padding: 14,
  borderRadius: 16,
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.10)",
};

export default function RunList({ runs, onDelete }: { runs: RunRow[]; onDelete: (id: string) => void }) {
  return (
    <div style={card}>
      <div style={{ fontWeight: 900, marginBottom: 10 }}>Últimos entrenos</div>

      {runs.length ? (
        <div style={{ display: "grid", gap: 10 }}>
          {runs.slice(0, 30).map((r) => (
            <div key={r.id} style={{ padding: 12, borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                <div style={{ fontWeight: 900 }}>{r.type} · {r.dateISO}</div>
                <button onClick={() => onDelete(r.id)} style={{ background: "transparent", border: "none", color: "rgba(244,63,94,0.95)", cursor: "pointer", fontWeight: 900 }}>
                  Eliminar
                </button>
              </div>
              <div style={{ opacity: 0.85, fontSize: 13 }}>
                {r.distanceKm} km · {formatDuration(r.durationSec)} · {formatPace(r.paceSecPerKm)} · <b>{r.dp} DP</b> · Fatiga {r.fatigue}
              </div>
              {r.notes && <div style={{ opacity: 0.75, fontSize: 13 }}>{r.notes}</div>}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ opacity: 0.8 }}>Registra tu primer entreno.</div>
      )}
    </div>
  );
}
