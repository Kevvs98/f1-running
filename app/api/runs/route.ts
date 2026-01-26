// app/api/runs/route.ts
import { NextResponse } from "next/server";
import { computeDP, computePaceSecPerKm, RunInput, RunRow } from "@/src/domain/run";
import { uid } from "@/src/lib/id";
import { deleteRun, insertRun, listRuns } from "@/src/data/runs.repo";

export async function GET() {
  const runs = await listRuns();
  return NextResponse.json({ ok: true, data: runs });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Partial<RunInput> | null;
  if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });

  const dateISO = String(body.dateISO ?? "");
  const type = body.type as any;
  const distanceKm = Number(body.distanceKm);
  const durationSec = Number(body.durationSec);
  const fatigue = Number(body.fatigue) as any;
  const notes = body.notes ? String(body.notes) : null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return NextResponse.json({ ok: false, error: "Invalid dateISO" }, { status: 400 });
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return NextResponse.json({ ok: false, error: "Invalid distanceKm" }, { status: 400 });
  if (!Number.isFinite(durationSec) || durationSec <= 0) return NextResponse.json({ ok: false, error: "Invalid durationSec" }, { status: 400 });
  if (![1,2,3,4,5].includes(fatigue)) return NextResponse.json({ ok: false, error: "Invalid fatigue" }, { status: 400 });

  const paceSecPerKm = computePaceSecPerKm(distanceKm, durationSec);
  const dp = computeDP(type, fatigue);

  const run: RunRow = {
    id: uid(),
    createdAt: new Date().toISOString(),
    dateISO,
    type,
    distanceKm,
    durationSec,
    fatigue,
    notes,
    paceSecPerKm,
    dp,
  };

  const created = await insertRun(run);
  return NextResponse.json({ ok: true, data: created });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });

  await deleteRun(id);
  return NextResponse.json({ ok: true });
}
