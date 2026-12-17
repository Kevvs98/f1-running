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

/**
 * DP (puntos de temporada) = carga de entrenamiento.
 *
 *   DP = minutos × factor de intensidad del tipo, con tope de MAX_DP_PER_RUN.
 *
 * - Escala con el trabajo real: 60 min de Easy valen el doble que 30 min.
 * - Usa duración, no distancia, para que un corredor lento no gane menos por el mismo esfuerzo.
 * - La fatiga NO cambia los puntos: se registra para coaching (detectar sobrecarga),
 *   así no se premia terminar reventado ni se castiga el esfuerzo.
 * - El tope por sesión evita que una sola carrera larga decida la temporada:
 *   lo que gana es la constancia.
 */
export const INTENSITY: Record<RunType, number> = {
  Recovery: 0.6,
  Easy: 0.8,
  Long: 0.9,
  Tempo: 1.2,
  RacePace: 1.3,
  Intervals: 1.4,
  Race: 1.5,
};

export const MAX_DP_PER_RUN = 150;

export function computeDP(type: RunType, durationSec: number) {
  if (!(durationSec > 0)) return 0;
  const minutes = durationSec / 60;
  return Math.min(MAX_DP_PER_RUN, Math.round(minutes * INTENSITY[type]));
}

/** Ritmo plausible para correr/caminar: entre 2:30/km y 20:00/km. Filtra errores de captura y trampas. */
export const MIN_PACE_SEC_PER_KM = 150;
export const MAX_PACE_SEC_PER_KM = 1200;

export function isPlausiblePace(paceSecPerKm: number) {
  return paceSecPerKm >= MIN_PACE_SEC_PER_KM && paceSecPerKm <= MAX_PACE_SEC_PER_KM;
}
