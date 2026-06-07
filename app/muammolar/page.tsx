"use client";

import PageHeader from "@/components/PageHeader";
import { PROBLEMS } from "@/lib/problemsData";

export default function ProblemsPage() {
  return (
    <div>
      <PageHeader
        title="Muammolar va yechimlar"
        subtitle="7 ta asosiy muammo turi, signallar, harakatlar va kafolat matnlari"
      />
      <div className="space-y-4">
        {PROBLEMS.map((p) => (
          <div key={p.id} className="card overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-slate-50 to-transparent border-b border-slate-100 flex items-center gap-3">
              <span className="text-2xl">{p.emoji}</span>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  Muammo #{p.id.replace("P", "")}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{p.title}</h3>
              </div>
            </div>
            <div className="p-5 grid lg:grid-cols-3 gap-5">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Mijoz signalla­ri
                </div>
                <ul className="space-y-1.5">
                  {p.signs.map((s, i) => (
                    <li key={i} className="text-sm text-slate-700 bg-rose-50/60 rounded-md px-2.5 py-1.5">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Yechim / harakat
                </div>
                <ul className="space-y-1.5">
                  {p.actions.map((a, i) => (
                    <li key={i} className="text-sm text-slate-700 flex gap-2">
                      <span className="text-emerald-500 shrink-0">✓</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Kafolat matni
                </div>
                <div className="text-sm text-slate-800 italic bg-emerald-50/60 border border-emerald-100 rounded-lg p-3 leading-relaxed">
                  {p.guarantee}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tools.map((t) => (
                    <span key={t} className="chip bg-slate-100 text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
