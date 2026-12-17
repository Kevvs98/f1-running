"use client";

import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";
import Logo from "@/src/ui/Logo";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="pt-safe pb-safe flex min-h-dvh flex-col items-center justify-center px-5">
      <form onSubmit={onSubmit} className="grid w-full max-w-sm gap-5">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-16 w-16" />
          <h1 className="mt-4 text-3xl font-black tracking-tight">Apex Running</h1>
          <p className="mt-1 text-slate-400">Cada kilómetro suma a tu temporada.</p>
        </div>

        {status === "sent" ? (
          <div className="rounded-2xl bg-emerald-500/15 p-4 text-center text-emerald-100 ring-1 ring-emerald-500/30">
            Te mandamos un link a <b>{email}</b>. Ábrelo desde este dispositivo para entrar.
          </div>
        ) : (
          <>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-2xl bg-surface px-4 py-4 text-white ring-1 ring-line outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-2xl bg-gradient-to-r from-accent to-accent-2 py-4 text-base font-black text-black shadow-lg shadow-accent/20 transition active:scale-[0.98] disabled:opacity-60"
            >
              {status === "sending" ? "Enviando…" : "Entrar con mi correo"}
            </button>
            <p className="text-center text-xs text-slate-500">Sin contraseñas: te llega un link para iniciar sesión.</p>
          </>
        )}

        {status === "error" && <div className="text-center text-sm text-rose-300">{message}</div>}
      </form>
    </div>
  );
}
