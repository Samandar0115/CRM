"use client";

import PageHeader from "@/components/PageHeader";
import { COMPETITOR_TABLE, SALES_ARGUMENTS } from "@/lib/problemsData";

export default function CompetitorsPage() {
  return (
    <div>
      <PageHeader
        title="iPost vs raqobatchilar"
        subtitle="Sotuvdagi asosiy argumentlar va taqqoslama jadval"
      />

      <div className="card overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Mezon</th>
                <th className="px-4 py-3 font-semibold text-brand-700">iPost ✅</th>
                <th className="px-4 py-3 font-semibold">ChinaPost</th>
                <th className="px-4 py-3 font-semibold">Raqobatchi A</th>
                <th className="px-4 py-3 font-semibold">Raqobatchi B</th>
                <th className="px-4 py-3 font-semibold">Raqobatchi C</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPETITOR_TABLE.map((row) => (
                <tr key={row.metric} className={row.highlight ? "bg-brand-50/30" : ""}>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.metric}</td>
                  <td className="px-4 py-3 text-emerald-700 font-semibold">{row.ipost}</td>
                  <td className="px-4 py-3 text-slate-600">{row.chinapost}</td>
                  <td className="px-4 py-3 text-slate-600">{row.a}</td>
                  <td className="px-4 py-3 text-slate-600">{row.b}</td>
                  <td className="px-4 py-3 text-slate-600">{row.c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="section-title mb-4">💬 Sotuv argumentlari — mijozga aytish kerak</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {SALES_ARGUMENTS.map((a, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/40"
            >
              <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">
                ✓
              </span>
              <span className="text-sm text-slate-800 leading-relaxed">{a}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <Advantage emoji="💲" title="1 kg = 6$" desc="Bozordagi eng qulay narx" />
        <Advantage emoji="🚚" title="Bepul dostavka" desc="O'zbekiston bo'ylab 900+ filial" />
        <Advantage emoji="🏪" title="900+ filial" desc="EMU + UzPost + iPost" />
        <Advantage emoji="📱" title="Payme to'lov" desc="Qulay online" />
        <Advantage emoji="♾️" title="Limit yo'q" desc="Oylik chegara yo'q" />
        <Advantage emoji="✈️" title="Avia kargo" desc="Tez yetkazib berish" />
        <Advantage emoji="⚖️" title="100 gr minimum" desc="Kichik buyurtma ham" />
        <Advantage emoji="🏆" title="VIP xizmat" desc="Shaxsiy menejer" />
      </div>
    </div>
  );
}

function Advantage({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <div className="card p-4 flex items-start gap-3">
      <div className="text-2xl">{emoji}</div>
      <div>
        <div className="font-semibold text-slate-900 text-sm">{title}</div>
        <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
      </div>
    </div>
  );
}
