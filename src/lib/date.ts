// src/lib/date.ts
export function todayISO(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatPace(secPerKm: number) {
  if (!secPerKm) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}/km`;
}

export function parseDurationToSec(input: string) {
  const t = input.trim();
  if (!t) return null;

  if (t.includes(":")) {
    // m:ss o h:mm:ss
    const parts = t.split(":").map(Number);
    if (parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
    const [h, m, s] = parts.length === 3 ? parts : [0, parts[0], parts[1]];
    if (s >= 60 || (parts.length === 3 && m >= 60)) return null;
    const total = Math.round(h * 3600 + m * 60 + s);
    return total > 0 ? total : null;
  }

  const minutes = Number(t);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  return Math.round(minutes * 60);
}
