// src/domain/run.ts
export type RunType = "Easy" | "Tempo" | "Intervals" | "Long" | "Recovery" | "RacePace" | "Race";
export type Fatigue = 1 | 2 | 3 | 4 | 5;

export type RunInput = {
  dateISO: string;        // YYYY-MM-DD
  type: RunType;
  distanceKm: number;
  durationSec: number;
  fatigue: Fatigue;
  notes?: string | null;
};

export type RunRow = RunInput & {
  id: string;
  createdAt: string;      // ISO timestamp
  paceSecPerKm: number;
  dp: number;
};

export function computePaceSecPerKm(distanceKm: number, durationSec: number) {
  if (!(distanceKm > 0) || !(durationSec > 0)) return 0;
  return Math.round(durationSec / distanceKm);
}

export function computeDP(type: RunType, fatigue: Fatigue) {
  const base =
    type === "Long" ? 20 :
    type === "Tempo" ? 15 :
    type === "Intervals" ? 18 :
    type === "RacePace" ? 16 :
    type === "Recovery" ? 8 :
    type === "Race" ? 30 :
    10;

  const mult =
    fatigue === 1 ? 1.15 :
    fatigue === 2 ? 1.0 :
    fatigue === 3 ? 0.9 :
    fatigue === 4 ? 0.75 :
    0.6;

  return Math.round(base * mult);
}
