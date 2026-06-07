"use client";

import PageHeader from "@/components/PageHeader";
import { SCRIPT_STAGES, FILTER_STAGES } from "@/lib/scriptData";

export default function ScriptPage() {
  return (
    <div>
      <PageHeader
        title="Qo'ng'iroq skripti"
        subtitle="VIP mijoz uchun 7 bosqichli professional suhbat"
      />

      <div className="space-y-4 mb-10">
        {SCRIPT_STAGES.map((s) => (
          <div key={s.id} className="card p-5">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold flex items-center justify-center text-lg shadow-sm">
                {s.id}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{s.emoji}</span>
                  <h3 className="text-lg font-semibold text-slate-900">{s.title}</h3>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 mb-3 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Dialog
                  </div>
                  <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">{s.dialog}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Taktika
                    </div>
                    <ul className="text-sm text-slate-700 space-y-1">
                      {s.tactics.map((t, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-brand-500">•</span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Maqsad
                    </div>
                    <div className="text-sm text-slate-800 font-medium">{s.goal}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PageHeader
        title="Filtr mexanizmi"
        subtitle="Mijoz gapirmaganda muammoni aniqlash texnikasi"
      />
      <div className="grid lg:grid-cols-2 gap-3">
        {FILTER_STAGES.map((f) => (
          <div key={f.id} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="chip bg-violet-50 text-violet-700 ring-1 ring-violet-200">
                {f.id}
              </span>
              <h4 className="font-semibold text-slate-900 text-sm">{f.technique}</h4>
            </div>
            <div className="text-sm text-slate-700 italic bg-slate-50 rounded-lg p-3 mb-2 leading-relaxed">
              {f.example}
            </div>
            <div className="text-xs text-slate-500">
              <b className="text-emerald-700">Natija:</b> {f.result}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
