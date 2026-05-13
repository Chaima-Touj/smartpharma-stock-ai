"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const [email, setEmail] = useState("admin@smartpharma.ai");
  const [password, setPassword] = useState("admin1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
      setError("Login denied");
      setLoading(false);
      return;
    }
    const payload = await response.json();
    auth.login(payload.user, payload.token ?? "demo-token");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.07] p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-ink">
          <Activity className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">SmartPharma</h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-mint/75">Stock AI</p>
        </div>
      </div>
      <p className="text-sm leading-6 text-white/55">Enter the premium HealthTech command center demo.</p>
      <label className="mt-6 block text-sm font-bold text-white/70">
        Email
        <input className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm font-semibold text-white outline-none focus:border-mint/50" value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="mt-4 block text-sm font-bold text-white/70">
        Password
        <input className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm font-semibold text-white outline-none focus:border-mint/50" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {error ? <p className="mt-4 rounded-xl border border-coral/20 bg-coral/10 px-3 py-2 text-sm font-bold text-coral">{error}</p> : null}
      <button disabled={loading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-mint px-4 py-3 text-sm font-black text-ink transition active:scale-95 hover:bg-white disabled:opacity-60">
        {loading ? "Opening..." : "Open command center"}
        <ArrowRight className="h-4 w-4" />
      </button>
      <p className="mt-4 text-xs text-white/40">Demo: admin@smartpharma.ai / admin1234</p>
    </form>
  );
}
