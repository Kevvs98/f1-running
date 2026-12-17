// src/ui/labels.ts — nombres y colores por tipo de entreno
import { RunType } from "@/src/domain/run";

export const RUN_TYPE_ORDER: RunType[] = ["Easy", "Recovery", "Long", "Tempo", "RacePace", "Intervals", "Race"];

export const RUN_TYPE_LABEL: Record<RunType, string> = {
  Easy: "Suave",
  Recovery: "Recuperación",
  Long: "Fondo",
  Tempo: "Tempo",
  RacePace: "Ritmo carrera",
  Intervals: "Series",
  Race: "Carrera",
};

// clases completas para que Tailwind las detecte
export const RUN_TYPE_CHIP: Record<RunType, string> = {
  Easy: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  Recovery: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  Long: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  Tempo: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  RacePace: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  Intervals: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  Race: "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-500/30",
};

export const FATIGUE_LABEL: Record<number, string> = {
  1: "Fresco",
  2: "Bien",
  3: "Normal",
  4: "Cansado",
  5: "Reventado",
};
