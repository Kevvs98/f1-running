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

/** "2026-12-17" → "jue 17 dic" (fecha local, sin desfase de zona horaria) */
export function formatDateShort(dateISO: string) {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(y, m - 1, d)
    .toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })
    .replace(/\./g, "");
}

/** Los últimos n días en ISO local, del más antiguo a hoy. */
export function lastNDaysISO(n: number, from = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from);
    d.setDate(from.getDate() - (n - 1 - i));
    return todayISO(d);
  });
}
