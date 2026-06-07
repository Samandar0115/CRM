"use client";

import { useState } from "react";
import {
  ALL_APPS,
  ALL_DELIVERY_METHODS,
  ALL_STATUSES,
  APP_LABELS,
  COMPETITORS,
  DELIVERY_LABELS,
  PROBLEM_TYPES,
  REGIONS,
  STATUS_LABELS,
  TARIFFS,
} from "@/lib/constants";
import { useAppData } from "@/lib/storage";
import type { Customer, AppToTeach, DeliveryMethod, CustomerStatus } from "@/lib/types";

export type CustomerFormValues = Omit<
  Customer,
  "id" | "createdAt" | "updatedAt" | "interactions"
>;

const empty: CustomerFormValues = {
  fullName: "",
  phone: "",
  extraPhone: "",
  region: "",
  address: "",
  assignedOperatorId: undefined,
  status: "yangi",
  callbackDate: "",
  orderStartDate: "",
  appsToTeach: [],
  preferredBranch: "",
  deliveryMethod: undefined,
  tariff: "",
  previousCompetitor: "",
  problemType: "",
  monthlyOrderEstimate: "",
  bonusOffered: "",
  notes: "",
};

export default function CustomerForm({
  initial,
  onSubmit,
  submitLabel = "Saqlash",
  onCancel,
}: {
  initial?: Partial<CustomerFormValues>;
  onSubmit: (values: CustomerFormValues) => void;
  submitLabel?: string;
  onCancel?: () => void;
}) {
  const data = useAppData();
  const [v, setV] = useState<CustomerFormValues>({ ...empty, ...initial });
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) {
    setV((prev) => ({ ...prev, [key]: value }));
  }

  function toggleApp(app: AppToTeach) {
    setV((prev) => ({
      ...prev,
      appsToTeach: prev.appsToTeach.includes(app)
        ? prev.appsToTeach.filter((a) => a !== app)
        : [...prev.appsToTeach, app],
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!v.fullName.trim()) {
      setError("Mijoz ismi shart");
      return;
    }
    if (!v.phone.trim()) {
      setError("Telefon raqami shart");
      return;
    }
    setError(null);
    onSubmit({
      ...v,
      fullName: v.fullName.trim(),
      phone: v.phone.trim(),
      extraPhone: v.extraPhone?.trim() || undefined,
      region: v.region?.trim() || undefined,
      address: v.address?.trim() || undefined,
      preferredBranch: v.preferredBranch?.trim() || undefined,
      tariff: v.tariff?.trim() || undefined,
      previousCompetitor: v.previousCompetitor?.trim() || undefined,
      problemType: v.problemType?.trim() || undefined,
      monthlyOrderEstimate: v.monthlyOrderEstimate?.trim() || undefined,
      bonusOffered: v.bonusOffered?.trim() || undefined,
      callbackDate: v.callbackDate || undefined,
      orderStartDate: v.orderStartDate || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Asosiy ma'lumotlar */}
      <Section title="Asosiy ma'lumotlar" emoji="👤">
        <Field label="To'liq ism" required>
          <input
            className="input"
            value={v.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            placeholder="Aliyev Vali"
          />
        </Field>
        <Field label="Telefon raqami" required>
          <input
            className="input"
            value={v.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+998 90 123 45 67"
          />
        </Field>
        <Field label="Qo'shimcha telefon">
          <input
            className="input"
            value={v.extraPhone ?? ""}
            onChange={(e) => update("extraPhone", e.target.value)}
            placeholder="(ixtiyoriy)"
          />
        </Field>
        <Field label="Viloyat">
          <select
            className="input"
            value={v.region ?? ""}
            onChange={(e) => update("region", e.target.value)}
          >
            <option value="">— Tanlang —</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Manzil" span={2}>
          <input
            className="input"
            value={v.address ?? ""}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Tuman, ko'cha, uy"
          />
        </Field>
      </Section>

      {/* Holat va biriktirish */}
      <Section title="Holat va biriktirish" emoji="🎯">
        <Field label="Holat">
          <select
            className="input"
            value={v.status}
            onChange={(e) => update("status", e.target.value as CustomerStatus)}
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Biriktirilgan xodim">
          <select
            className="input"
            value={v.assignedOperatorId ?? ""}
            onChange={(e) =>
              update("assignedOperatorId", e.target.value || undefined)
            }
          >
            <option value="">— Biriktirilmagan —</option>
            {data.employees
              .filter((e) => e.active)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Qayta qo'ng'iroq sanasi">
          <input
            type="date"
            className="input"
            value={v.callbackDate?.slice(0, 10) ?? ""}
            onChange={(e) => update("callbackDate", e.target.value)}
          />
        </Field>
        <Field label="Buyurtma boshlash sanasi">
          <input
            type="date"
            className="input"
            value={v.orderStartDate?.slice(0, 10) ?? ""}
            onChange={(e) => update("orderStartDate", e.target.value)}
          />
        </Field>
      </Section>

      {/* Xizmat va o'rgatish */}
      <Section title="Xizmat detallari" emoji="📦">
        <Field label="Yetkazib berish usuli">
          <select
            className="input"
            value={v.deliveryMethod ?? ""}
            onChange={(e) =>
              update(
                "deliveryMethod",
                (e.target.value || undefined) as DeliveryMethod | undefined
              )
            }
          >
            <option value="">— Tanlang —</option>
            {ALL_DELIVERY_METHODS.map((d) => (
              <option key={d} value={d}>
                {DELIVERY_LABELS[d]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tarif rejasi">
          <select
            className="input"
            value={v.tariff ?? ""}
            onChange={(e) => update("tariff", e.target.value)}
          >
            <option value="">— Tanlang —</option>
            {TARIFFS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Filial / olib ketish joyi">
          <input
            className="input"
            value={v.preferredBranch ?? ""}
            onChange={(e) => update("preferredBranch", e.target.value)}
            placeholder="Filial nomi yoki manzili"
          />
        </Field>
        <Field label="Oylik buyurtma taxminiy soni">
          <input
            className="input"
            value={v.monthlyOrderEstimate ?? ""}
            onChange={(e) => update("monthlyOrderEstimate", e.target.value)}
            placeholder="Masalan: 5-10 ta"
          />
        </Field>
        <Field label="Mijozga o'rgatish kerak bo'lgan ilovalar" span={2}>
          <div className="flex flex-wrap gap-2">
            {ALL_APPS.map((a) => {
              const on = v.appsToTeach.includes(a);
              return (
                <button
                  type="button"
                  key={a}
                  onClick={() => toggleApp(a)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition border ${
                    on
                      ? "bg-brand-50 border-brand-300 text-brand-700"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {on && "✓ "}
                  {APP_LABELS[a]}
                </button>
              );
            })}
          </div>
        </Field>
      </Section>

      {/* VIP konteksti */}
      <Section title="VIP konteksti" emoji="💎">
        <Field label="Avvalgi raqobatchi">
          <select
            className="input"
            value={v.previousCompetitor ?? ""}
            onChange={(e) => update("previousCompetitor", e.target.value)}
          >
            <option value="">— Tanlang —</option>
            {COMPETITORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Yuzaga kelgan muammo turi">
          <select
            className="input"
            value={v.problemType ?? ""}
            onChange={(e) => update("problemType", e.target.value)}
          >
            <option value="">— Tanlang —</option>
            {PROBLEM_TYPES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Taklif qilingan bonus / imtiyoz" span={2}>
          <input
            className="input"
            value={v.bonusOffered ?? ""}
            onChange={(e) => update("bonusOffered", e.target.value)}
            placeholder="Masalan: Birinchi buyurtma 50% chegirma"
          />
        </Field>
      </Section>

      {/* Izoh */}
      <Section title="Qo'shimcha izoh" emoji="📝">
        <Field span={2}>
          <textarea
            className="input min-h-[120px]"
            value={v.notes}
            onChange={(e) => update("notes", e.target.value)}
            placeholder="Mijoz haqida muhim eslatmalar, kelishuvlar, individual yondashuv..."
          />
        </Field>
      </Section>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2 border-t border-slate-200">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Bekor qilish
          </button>
        )}
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function Section({
  title,
  emoji,
  children,
}: {
  title: string;
  emoji: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{emoji}</span>
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
  span,
}: {
  label?: string;
  required?: boolean;
  children: React.ReactNode;
  span?: number;
}) {
  return (
    <div className={span === 2 ? "sm:col-span-2" : ""}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-rose-500"> *</span>}
        </label>
      )}
      {children}
    </div>
  );
}
