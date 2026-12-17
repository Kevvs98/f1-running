// src/data/runs.repo.ts — persistencia en Supabase (Postgres + RLS)
import type { SupabaseClient } from "@supabase/supabase-js";
import { RunRow } from "@/src/domain/run";

type DbRun = {
  id: string;
  created_at: string;
  date: string;
  type: RunRow["type"];
  distance_km: number | string;
  duration_sec: number;
  fatigue: RunRow["fatigue"];
  notes: string | null;
  pace_sec_per_km: number;
  dp: number;
};

const COLUMNS = "id, created_at, date, type, distance_km, duration_sec, fatigue, notes, pace_sec_per_km, dp";

function toRow(r: DbRun): RunRow {
  return {
    id: r.id,
    createdAt: r.created_at,
    dateISO: r.date,
    type: r.type,
    distanceKm: Number(r.distance_km),
    durationSec: r.duration_sec,
    fatigue: r.fatigue,
    notes: r.notes,
    paceSecPerKm: r.pace_sec_per_km,
    dp: r.dp,
  };
}

export async function listRuns(db: SupabaseClient): Promise<RunRow[]> {
  const { data, error } = await db
    .from("runs")
    .select(COLUMNS)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as DbRun[]).map(toRow);
}

export async function insertRun(db: SupabaseClient, run: Omit<RunRow, "id" | "createdAt">): Promise<RunRow> {
  const { data, error } = await db
    .from("runs")
    .insert({
      date: run.dateISO,
      type: run.type,
      distance_km: run.distanceKm,
      duration_sec: run.durationSec,
      fatigue: run.fatigue,
      notes: run.notes ?? null,
      pace_sec_per_km: run.paceSecPerKm,
      dp: run.dp,
    })
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return toRow(data as DbRun);
}

export async function deleteRun(db: SupabaseClient, id: string): Promise<void> {
  const { error } = await db.from("runs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
