"use client";

import { useAppData, setCurrentOperator } from "@/lib/storage";

export default function OperatorSwitcher() {
  const data = useAppData();
  const current = data.employees.find((e) => e.id === data.currentOperatorId);

  return (
    <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
        Joriy xodim
      </div>
      <select
        value={data.currentOperatorId ?? ""}
        onChange={(e) => setCurrentOperator(e.target.value || undefined)}
        className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
      >
        <option value="">— Tanlanmagan —</option>
        {data.employees
          .filter((e) => e.active)
          .map((e) => (
            <option key={e.id} value={e.id}>
              {e.role === "manager" ? "👑 " : "🎧 "} {e.name}
            </option>
          ))}
      </select>
      {current && (
        <div className="text-[10px] text-slate-500 mt-1">
          {current.role === "manager" ? "Boshqaruvchi" : "Operator"}
        </div>
      )}
    </div>
  );
}
