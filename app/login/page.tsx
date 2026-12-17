"use client";

import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";
import Logo from "@/src/ui/Logo";

/**
 * Login sin contraseña. El correo trae un código y un link:
 * - Código: funciona siempre, incluida la app instalada en iPhone,
 *   que no comparte sesión con Safari (donde se abriría el link).
 * - Link: atajo cuando se abre en el mismo navegador.
 */
export default function LoginPage() {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const inputCls =
    "w-full rounded-2xl bg-surface px-4 py-4 text-white ring-1 ring-line outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-accent";
  const buttonCls =
    "rounded-2xl bg-gradient-to-r from-accent to-accent-2 py-4 text-base font-black text-black shadow-lg shadow-accent/20 transition active:scale-[0.98] disabled:opacity-60";

  async function sendEmail(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { error } = await createClient().auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) return setMessage(error.message);
      setStep("code");
    } catch (err) {
      setMessage((err as Error).message || "No se pudo enviar el código");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { error } = await createClient().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
      if (error) return setMessage("Código incorrecto o vencido. Revisa el correo más reciente o pide uno nuevo.");
      window.location.replace("/");
    } catch (err) {
      setMessage((err as Error).message || "No se pudo verificar el código");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pt-safe pb-safe flex min-h-dvh flex-col items-center justify-center px-5">
      <div className="grid w-full max-w-sm gap-5">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-16 w-16" />
          <h1 className="mt-4 text-3xl font-black tracking-tight">Apex Running</h1>
          <p className="mt-1 text-slate-400">Cada kilómetro suma a tu temporada.</p>
        </div>

        {step === "email" ? (
          <form onSubmit={sendEmail} className="grid gap-4">
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className={inputCls}
            />
            <button type="submit" disabled={busy} className={buttonCls}>
              {busy ? "Enviando…" : "Entrar con mi correo"}
            </button>
            <p className="text-center text-xs text-slate-500">Sin contraseñas: te mandamos un código de acceso.</p>
          </form>
        ) : (
          <form onSubmit={verifyCode} className="grid gap-4">
            <p className="text-center text-sm text-slate-300">
              Escribe el código que mandamos a <b className="text-white">{email}</b>
            </p>
            <input
              required
              autoFocus
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6,10}"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className={`${inputCls} text-center font-mono text-2xl tracking-[0.4em]`}
            />
            <button type="submit" disabled={busy || code.length < 6} className={buttonCls}>
              {busy ? "Verificando…" : "Entrar"}
            </button>
            <div className="flex justify-between text-sm">
              <button type="button" onClick={() => { setStep("email"); setCode(""); setMessage(""); }} className="text-slate-400">
                Cambiar correo
              </button>
              <button type="button" disabled={busy} onClick={() => sendEmail()} className="font-semibold text-accent">
                Reenviar código
              </button>
            </div>
          </form>
        )}

        {message && <div className="text-center text-sm text-rose-300">{message}</div>}
      </div>
    </div>
  );
}
