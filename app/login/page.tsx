"use client";

import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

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
    <div style={{ minHeight: "100vh", background: "#0b0f19", color: "white", display: "grid", placeItems: "center", padding: 18 }}>
      <form
        onSubmit={onSubmit}
        style={{ width: "100%", maxWidth: 380, display: "grid", gap: 12, padding: 20, borderRadius: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)" }}
      >
        <div style={{ fontSize: 22, fontWeight: 900 }}>Apex Running</div>
        <div style={{ opacity: 0.8, fontSize: 14 }}>Entra con tu correo. Te mandamos un link para iniciar sesión.</div>

        {status === "sent" ? (
          <div style={{ padding: 12, borderRadius: 12, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" }}>
            Revisa tu correo ({email}) y abre el link.
          </div>
        ) : (
          <>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(0,0,0,0.35)", color: "white", outline: "none" }}
            />
            <button
              type="submit"
              disabled={status === "sending"}
              style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid rgba(245,158,11,0.30)", background: "rgba(245,158,11,0.18)", color: "white", fontWeight: 800, cursor: "pointer" }}
            >
              {status === "sending" ? "Enviando…" : "Enviar link"}
            </button>
          </>
        )}

        {status === "error" && <div style={{ color: "#fda4af", fontSize: 13 }}>{message}</div>}
      </form>
    </div>
  );
}
