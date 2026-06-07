"use client";

import { useState } from "react";
import {
  ALL_INTERACTION_TYPES,
  ALL_STATUSES,
  INTERACTION_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import { useAppData } from "@/lib/storage";
import type { CustomerStatus, InteractionType } from "@/lib/types";

export interface InteractionFormValues {
  type: InteractionType;
  operatorId?: string;
  scriptStage?: number;
  outcome: string;
  notes?: string;
  statusChange?: CustomerStatus;
  callbackDate?: string;
}

export default function InteractionForm({
  defaultOperatorId,
  onSubmit,
  onCancel,
}: {
  defaultOperatorId?: string;
  onSubmit: (v: InteractionFormValues) => void;
  onCancel?: () => void;
}) {
  const data = useAppData();
  const [type, setType] = useState<InteractionType>("qongiroq");
  const [operatorId, setOperatorId] = useState(defaultOperatorId ?? "");
  const [scriptStage, setScriptStage] = useState<number | "">("");
  const [outcome, setOutcome] = useState("");
  const [notes, setNotes] = useState("");
  const [statusChange, setStatusChange] = useState<CustomerStatus | "">("");
  const [callbackDate, setCallbackDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handle(e: React.FormEvent) {
    e.preventDefault();
    if (!outcome.trim()) {
      setError("Natijani yozing");
      return;
    }
    setError(null);
    onSubmit({
      type,
      operatorId: operatorId || undefined,
      scriptStage: typeof scriptStage === "number" ? scriptStage : undefined,
      outcome: outcome.trim(),
      notes: notes.trim() || undefined,
      statusChange: statusChange || undefined,
      callbackDate: callbackDate || undefined,
    });
  }

  const quickOutcomes = [
    "Bog'landim, gaplashdik",
    "Javob bermadi",
    "Qayta qo'ng'iroq qilaman dedi",
    "Buyurtma berishni boshladi",
    "Hozircha rad etdi",
    "Telegram orqali xabar yubordim",
    "Filialga yo'naltirdim",
    "Ilovani o'rgatdim",
  ];

  return (
    <form onSubmit={handle} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Aloqa turi</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as InteractionType)}
            className="input"
          >
            {ALL_INTERACTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {INTERACTION_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Xodim</label>
          <select
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            className="input"
          >
            <option value="">— Tanlanmagan —</option>
            {data.employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {type === "qongiroq" && (
        <div>
          <label className="label">Skript bosqichi (ixtiyoriy)</label>
          <select
            value={scriptStage}
            onChange={(e) => setScriptStage(e.target.value ? Number(e.target.value) : "")}
            className="input"
          >
            <option value="">— Belgilanmagan —</option>
            <option value="1">1 — Salomlashish</option>
            <option value="2">2 — Ehtiyojni aniqlash</option>
            <option value="3">3 — Filtrlash</option>
            <option value="4">4 — Taqdimot</option>
            <option value="5">5 — E'tirozni tinglash</option>
            <option value="6">6 — Yechim taklif</option>
            <option value="7">7 — Sotuv / keyingi qadam</option>
          </select>
        </div>
      )}

      <div>
        <label className="label">Natija / qisqa xulosa *</label>
        <input
          className="input"
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
          placeholder="Masalan: «Bog'landim, ertaga qayta qo'ng'iroq qilishni so'radi»"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {quickOutcomes.map((q) => (
            <button
              type="button"
              key={q}
              onClick={() => setOutcome(q)}
              className="text-xs px-2 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Batafsil izoh</label>
        <textarea
          className="input min-h-[90px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Mijoz nima dedi, qanday yechim taklif qildingiz, va h.k."
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="label">Holatni yangilash</label>
          <select
            value={statusChange}
            onChange={(e) => setStatusChange(e.target.value as CustomerStatus | "")}
            className="input"
          >
            <option value="">— O'zgartirilmasin —</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Qayta qo'ng'iroq sanasi</label>
          <input
            type="date"
            className="input"
            value={callbackDate}
            onChange={(e) => setCallbackDate(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Bekor qilish
          </button>
        )}
        <button type="submit" className="btn-primary">
          Yozuvni saqlash
        </button>
      </div>
    </form>
  );
}
