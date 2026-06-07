"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { TEMPLATES } from "@/lib/problemsData";

export default function TemplatesPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      /* ignore */
    }
  }

  return (
    <div>
      <PageHeader
        title="Xabar shablonlari"
        subtitle="Telegram / SMS uchun tayyor matnlar — [qavs] ichidagi joylarni to'ldiring"
      />
      <div className="grid lg:grid-cols-2 gap-4">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="card overflow-hidden">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{t.emoji}</span>
                <h3 className="font-semibold text-slate-900">{t.title}</h3>
              </div>
              <span className="chip bg-white text-slate-600 ring-1 ring-slate-200">
                {t.channel}
              </span>
            </div>
            <pre className="p-5 text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
              {t.body}
            </pre>
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => copy(t.id, t.body)}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                {copiedId === t.id ? "✓ Nusxalandi" : "📋 Nusxa olish"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
