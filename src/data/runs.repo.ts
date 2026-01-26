// src/data/runs.repo.ts
import { RunRow } from "@/src/domain/run";

const mem: { runs: RunRow[] } = globalThis as any;
if (!mem.runs) mem.runs = [];

export async function listRuns(): Promise<RunRow[]> {
  return [...mem.runs].sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

export async function insertRun(run: RunRow): Promise<RunRow> {
  mem.runs.unshift(run);
  return run;
}

export async function deleteRun(id: string): Promise<void> {
  mem.runs = mem.runs.filter((r) => r.id !== id);
}
