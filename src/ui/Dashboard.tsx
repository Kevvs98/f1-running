"use client";
import { RunRow } from "@/src/domain/run";

export default function Dashboard({ runs, weekTotalDP }: { runs: RunRow[]; weekTotalDP: number }) {
  const seasonDP = runs.reduce((a, r) => a + r.dp, 0);
  const sessions = runs.length;

  return (
    <div style={{ padding: 14, borderRadius: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)" }}>
      <div style={{ fontWeight: 900, marginBottom: 6 }}>Dashboard</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        <Stat label="DP total" value={seasonDP} />
        <Stat label="DP últimos 7 días" value={weekTotalDP} />
        <Stat label="Sesiones" value={sessions} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ padding: 12, borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ opacity: 0.8, fontSize: 12 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 900 }}>{value}</div>
    </div>
  );
}
