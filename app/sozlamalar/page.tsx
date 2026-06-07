"use client";

import { useRef, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import {
  exportJSON,
  importJSON,
  resetAppData,
  useAppData,
  useHydrated,
} from "@/lib/storage";

export default function SettingsPage() {
  const hydrated = useHydrated();
  const data = useAppData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  function handleExport() {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ipost-vip-crm-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: "ok", text: "Ma'lumotlar yuklab olindi." });
    setTimeout(() => setMessage(null), 2500);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJSON(String(reader.result));
      if (ok) {
        setMessage({ type: "ok", text: "Ma'lumotlar muvaffaqiyatli tiklandi." });
      } else {
        setMessage({ type: "err", text: "Fayl noto'g'ri formatda." });
      }
      setTimeout(() => setMessage(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const totalCustomers = data.customers.length;
  const totalInteractions = data.customers.reduce((s, c) => s + c.interactions.length, 0);
  const totalEmployees = data.employees.length;

  return (
    <div>
      <PageHeader title="Sozlamalar" subtitle="Ma'lumotlarni boshqarish va eksport" />

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <Stat label="Mijozlar" value={totalCustomers} />
        <Stat label="Aloqa yozuvlari" value={totalInteractions} />
        <Stat label="Xodimlar" value={totalEmployees} />
      </div>

      {message && (
        <div
          className={`mb-4 px-4 py-2.5 rounded-lg text-sm ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="card p-6 mb-4">
        <h2 className="section-title mb-2">📦 Zaxira nusxa (eksport)</h2>
        <p className="text-sm text-slate-600 mb-4">
          Barcha ma'lumotlarni JSON fayl sifatida yuklab oling. Bu fayl orqali keyinroq
          barcha mijozlar, xodimlar va aloqa tarixini qaytarish mumkin.
        </p>
        <button onClick={handleExport} className="btn-primary">
          ⬇ JSON sifatida yuklab olish
        </button>
      </div>

      <div className="card p-6 mb-4">
        <h2 className="section-title mb-2">📥 Tiklash (import)</h2>
        <p className="text-sm text-slate-600 mb-4">
          Avval yuklab olingan JSON fayldan ma'lumotlarni tiklang.{" "}
          <b className="text-rose-600">Diqqat:</b> joriy ma'lumotlar ustiga yoziladi.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          onChange={handleImport}
          className="hidden"
        />
        <button onClick={() => fileRef.current?.click()} className="btn-secondary">
          📂 Fayl tanlash
        </button>
      </div>

      <div className="card p-6 border-rose-200">
        <h2 className="section-title text-rose-700 mb-2">⚠️ Ma'lumotlarni tozalash</h2>
        <p className="text-sm text-slate-600 mb-4">
          Barcha mijozlar va aloqa tarixi o'chiriladi. Xodimlar boshlang'ich holatga
          qaytariladi. Bu amalni ortga qaytarib bo'lmaydi.
        </p>
        <button onClick={() => setConfirmReset(true)} className="btn-danger">
          Tizimni boshlang'ich holatga qaytarish
        </button>
      </div>

      <div className="mt-8 text-xs text-slate-500">
        <p>
          💡 <b>Ma'lumotlar qayerda saqlanadi?</b> Ma'lumotlar brauzeringizning lokal
          xotirasida (localStorage) saqlanadi. Boshqa kompyuter yoki brauzerdan kirsangiz —
          ma'lumotlar ko'rinmaydi. Xodimlar bilan birgalikda ishlash uchun zaxira faylni
          almashtirib turing yoki bulutli versiyani ishlatish mumkin.
        </p>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Tizimni tozalash"
        size="sm"
      >
        <p className="text-sm text-slate-700">
          Barcha mijozlar va aloqa yozuvlari o'chiriladi. Xodimlar 5 ta boshlang'ich holiga
          qaytadi. Davom etamizmi?
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setConfirmReset(false)} className="btn-secondary">
            Bekor qilish
          </button>
          <button
            onClick={() => {
              resetAppData();
              setConfirmReset(false);
              setMessage({ type: "ok", text: "Tizim boshlang'ich holatga qaytarildi." });
              setTimeout(() => setMessage(null), 2500);
            }}
            className="btn-danger"
          >
            Ha, tozalash
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wide font-semibold text-slate-500">{label}</div>
      <div className="text-3xl font-bold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
