// app/api/runs/route.ts
import { NextResponse } from "next/server";
import { computeDP, computePaceSecPerKm, Fatigue, isPlausiblePace, RunInput, RunType } from "@/src/domain/run";
import { deleteRun, insertRun, listRuns } from "@/src/data/runs.repo";
import { createClient } from "@/src/lib/supabase/server";

const RUN_TYPES: RunType[] = ["Easy", "Tempo", "Intervals", "Long", "Recovery", "RacePace", "Race"];

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

async function authed() {
  const db = await createClient();
  const { data } = await db.auth.getClaims();
  return data?.claims ? db : null;
}

export async function GET() {
  const db = await authed();
  if (!db) return fail("No autenticado", 401);
  try {
    return NextResponse.json({ ok: true, data: await listRuns(db) });
  } catch (e) {
    return fail((e as Error).message, 500);
  }
}

export async function POST(req: Request) {
  const db = await authed();
  if (!db) return fail("No autenticado", 401);

  const body = (await req.json().catch(() => null)) as Partial<RunInput> | null;
  if (!body) return fail("Invalid JSON", 400);

  const dateISO = String(body.dateISO ?? "");
  const type = body.type as RunType;
  const distanceKm = Number(body.distanceKm);
  const durationSec = Number(body.durationSec);
  const fatigue = Number(body.fatigue) as Fatigue;
  const notes = body.notes ? String(body.notes).slice(0, 500) : null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return fail("Invalid dateISO", 400);
  if (!RUN_TYPES.includes(type)) return fail("Invalid type", 400);
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return fail("Invalid distanceKm", 400);
  if (!Number.isFinite(durationSec) || durationSec <= 0) return fail("Invalid durationSec", 400);
  if (![1, 2, 3, 4, 5].includes(fatigue)) return fail("Invalid fatigue", 400);

  const paceSecPerKm = computePaceSecPerKm(distanceKm, durationSec);
  if (!isPlausiblePace(paceSecPerKm)) {
    return fail("Ritmo fuera de rango (entre 2:30 y 20:00 min/km). Revisa distancia y duración.", 400);
  }

  try {
    const created = await insertRun(db, {
      dateISO,
      type,
      distanceKm,
      durationSec,
      fatigue,
      notes,
      paceSecPerKm,
      dp: computeDP(type, durationSec),
    });
    return NextResponse.json({ ok: true, data: created });
  } catch (e) {
    return fail((e as Error).message, 500);
  }
}

export async function DELETE(req: Request) {
  const db = await authed();
  if (!db) return fail("No autenticado", 401);

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return fail("Missing id", 400);

  try {
    await deleteRun(db, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail((e as Error).message, 500);
  }
}
