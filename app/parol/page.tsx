"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { changePassword, useCurrentUser } from "@/lib/auth";
import { useHydrated } from "@/lib/storage";

export default function PasswordPage() {
  return (
    <Suspense fallback={<div className="text-slate-500">Yuklanmoqda...</div>}>
      <PasswordInner />
    </Suspense>
  );
}

function PasswordInner() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const router = useRouter();
  const params = useSearchParams();
  const mustChange = params.get("must") === "1";

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;
  if (!user) {
    router.replace("/login");
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next !== confirm) {
      setError("Yangi parollar bir-biriga mos kelmadi");
      return;
    }
    if (next.length < 4) {
      setError("Yangi parol kamida 4 ta belgidan iborat bo'lsin");
      return;
    }
    if (next === current) {
      setError("Yangi parol joriy paroldan farq qilishi shart");
      return;
    }
    setBusy(true);
    const result = await changePassword(user!.id, current, next);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Xato yuz berdi");
      return;
    }
    setSuccess(true);
    setTimeout(() => router.replace("/"), 1200);
  }

  return (
    <div>
      <PageHeader
        title="Parolni o'zgartirish"
        subtitle={
          mustChange
            ? "Boshlang'ich parolni o'zgartirib, kuchli yangi parol o'rnating"
            : "Yangi parol o'rnating"
        }
      />

      {mustChange && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-sm">
          ⚠️ Siz hali boshlang'ich paroldan foydalanyapsiz. Davom etishdan oldin uni o'zgartiring.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="card p-6 max-w-md space-y-4"
      >
        <div>
          <div className="text-xs text-slate-500 mb-1">Foydalanuvchi</div>
          <div className="font-medium text-slate-900">{user.name}</div>
          <div className="text-xs text-slate-500 mt-0.5">@{user.username}</div>
        </div>

        <div>
          <label className="label">Joriy parol</label>
          <input
            type="password"
            className="input"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="label">Yangi parol</label>
          <input
            type="password"
            className="input"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
            required
            minLength={4}
          />
        </div>

        <div>
          <label className="label">Yangi parolni tasdiqlang</label>
          <input
            type="password"
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
            minLength={4}
          />
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2.5 rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2.5 rounded-lg text-sm">
            ✓ Parol o'zgartirildi. Boshqaruv paneliga yo'naltirilmoqdasiz...
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          {!mustChange && (
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Bekor qilish
            </button>
          )}
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? "Saqlanmoqda..." : "Parolni saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}
