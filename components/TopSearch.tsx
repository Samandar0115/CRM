"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppData, useHydrated } from "@/lib/storage";

export default function TopSearch() {
  const hydrated = useHydrated();
  const data = useAppData();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    if (!q.trim() || !hydrated) return [];
    const needle = q.toLowerCase();
    return data.customers
      .filter(
        (c) =>
          c.fullName.toLowerCase().includes(needle) ||
          c.phone.toLowerCase().includes(needle) ||
          (c.region ?? "").toLowerCase().includes(needle)
      )
      .slice(0, 8);
  }, [q, data.customers, hydrated]);

  return (
    <div className="relative flex-1 max-w-xl">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          type="text"
          placeholder="Mijoz qidirish (ism, telefon, viloyat)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-white rounded-xl border border-slate-200 shadow-lg z-30 overflow-hidden">
          {results.map((c) => (
            <Link
              key={c.id}
              href={`/mijozlar/${c.id}`}
              className="flex items-center justify-between px-4 py-2.5 hover:bg-brand-50/60 text-sm"
              onClick={() => {
                setOpen(false);
                setQ("");
              }}
            >
              <span className="font-medium text-slate-800">{c.fullName}</span>
              <span className="text-xs text-slate-500">{c.phone}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
