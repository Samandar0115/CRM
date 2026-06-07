"use client";

import PageHeader from "@/components/PageHeader";
import { GUARANTEES } from "@/lib/problemsData";

export default function GuaranteesPage() {
  return (
    <div>
      <PageHeader
        title="VIP kafolat kartasi"
        subtitle="Har bir muammo uchun aniq kafolat — mijozga aytish va bajarish"
      />
      <div className="grid lg:grid-cols-2 gap-4">
        {GUARANTEES.map((g) => (
          <div key={g.id} className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center text-xl">
                {g.emoji}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{g.problem}</h3>
                <div className="text-xs text-amber-700 font-semibold mt-0.5">
                  ⏱️ Muddat: {g.deadline}
                </div>
              </div>
            </div>
            <div className="text-sm text-slate-800 bg-amber-50/60 border border-amber-100 rounded-lg p-3 mb-3 italic leading-relaxed">
              {g.text}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Amalga oshirish
            </div>
            <ul className="space-y-1">
              {g.execution.map((e, i) => (
                <li key={i} className="text-sm text-slate-700 flex gap-2">
                  <span className="text-emerald-500">✓</span>
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
