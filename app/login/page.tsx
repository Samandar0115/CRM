"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";
import { useAppData, useHydrated } from "@/lib/storage";
import { DEFAULT_CREDENTIALS } from "@/lib/seed";

export default function LoginPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const data = useAppData();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDefaults, setShowDefaults] = useState(false);

  useEffect(() => {
    if (hydrated && data.session?.userId) {
      router.replace("/");
    }
  }, [hydrated, data.session, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await login(username, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Kirish amalga oshmadi");
      return;
    }
    if (result.mustChangePassword) {
      router.replace("/parol?must=1");
    } else {
      router.replace("/");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#eef4ee" }}>
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
              iP
            </div>
            <div>
              <div className="font-bold text-slate-900 text-lg leading-tight">iPost VIP CRM</div>
              <div className="text-xs text-slate-500">Mijozlarga xizmat ko'rsatish tizimi</div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(15,23,42,0.06)] border border-slate-200/70 p-6 sm:p-8"
        >
          <h1 className="text-xl font-bold text-slate-900 mb-1">Tizimga kirish</h1>
          <p className="text-sm text-slate-500 mb-6">
            Login va parolingiz bilan tizimga kiring
          </p>

          <div className="space-y-4">
            <div>
              <label className="label">Login</label>
              <input
                type="text"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="masalan: operator1"
                autoComplete="username"
                autoFocus
                required
              />
            </div>

            <div>
              <label className="label">Parol</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2.5 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Tekshirilmoqda..." : "Kirish"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowDefaults((v) => !v)}
            className="mt-5 w-full text-xs text-slate-500 hover:text-slate-700"
          >
            {showDefaults ? "▲ Boshlang'ich parollarni yashirish" : "▼ Boshlang'ich parollarni ko'rsatish"}
          </button>

          {showDefaults && (
            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
              <div className="font-semibold mb-2">⚠️ Boshlang'ich akkauntlar (birinchi marta kirish uchun):</div>
              <div className="space-y-1.5 font-mono">
                {DEFAULT_CREDENTIALS.map((c) => (
                  <div key={c.username} className="flex justify-between bg-white/60 rounded-md px-2 py-1">
                    <span>{c.username}</span>
                    <span>{c.password}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[11px] text-amber-800 leading-relaxed">
                Birinchi kirgandan keyin tizim sizdan <b>yangi parol</b> kiritishni so'raydi.
                Bu ro'yxatni boshqalarga ko'rsatmang.
              </div>
            </div>
          )}
        </form>

        <div className="text-center text-xs text-slate-400 mt-6">
          iPost VIP CRM · {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
