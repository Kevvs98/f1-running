"use client";
import { Fatigue, RunType } from "@/src/domain/run";

const field: React.CSSProperties = {
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(0,0,0,0.35)",
  color: "white",
  outline: "none",
};

const card: React.CSSProperties = {
  padding: 14,
  borderRadius: 16,
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.10)",
};

export default function RunForm(props: {
  dateISO: string; setDateISO: (v: string) => void;
  type: RunType; setType: (v: RunType) => void;
  distanceKm: string; setDistanceKm: (v: string) => void;
  durationInput: string; setDurationInput: (v: string) => void;
  fatigue: Fatigue; setFatigue: (v: Fatigue) => void;
  notes: string; setNotes: (v: string) => void;
  onCreate: () => void;
}) {
  const {
    dateISO, setDateISO,
    type, setType,
    distanceKm, setDistanceKm,
    durationInput, setDurationInput,
    fatigue, setFatigue,
    notes, setNotes,
    onCreate,
  } = props;

  return (
    <div style={card}>
      <div style={{ fontWeight: 900, marginBottom: 10 }}>Registrar entreno</div>

      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", alignItems: "end" }}>
        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Fecha</div>
          <input type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} style={field} />
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Tipo</div>
          <select value={type} onChange={(e) => setType(e.target.value as RunType)} style={field}>
            <option value="Easy">Easy</option>
            <option value="Recovery">Recovery</option>
            <option value="Tempo">Tempo</option>
            <option value="Intervals">Intervals</option>
            <option value="RacePace">Race Pace</option>
            <option value="Long">Long</option>
            <option value="Race">Race</option>
          </select>
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Distancia (km)</div>
          <input value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} inputMode="decimal" style={field} />
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Duración (min, m:ss o h:mm:ss)</div>
          <input value={durationInput} onChange={(e) => setDurationInput(e.target.value)} placeholder="30, 28:15 o 1:45:00" style={field} />
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Fatiga (1–5)</div>
          <select value={fatigue} onChange={(e) => setFatigue(Number(e.target.value) as Fatigue)} style={field}>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>Notas</div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Opcional" style={field} />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          onClick={onCreate}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: "1px solid rgba(245,158,11,0.30)",
            background: "rgba(245,158,11,0.20)",
            color: "white",
            fontWeight: 900,
            cursor: "pointer",
          }}
        >
          Guardar
        </button>
      </div>
    </div>
  );
}
