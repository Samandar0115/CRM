"use client";

import Link from "next/link";
import { useMemo } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useAppData, useHydrated } from "@/lib/storage";
import { STATUS_LABELS } from "@/lib/constants";
import type { CustomerStatus } from "@/lib/types";

export default function DashboardPage() {
  const hydrated = useHydrated();
  const data = useAppData();

  const stats = useMemo(() => {
    const byStatus: Record<CustomerStatus, number> = {
      yangi: 0,
      qongiroq_kutilmoqda: 0,
      boglandim: 0,
      qayta_qongiroq: 0,
      buyurtma_boshladi: 0,
      doimiy_mijoz: 0,
      rad_etdi: 0,
      muddati_otib_ketdi: 0,
    };
    let assigned = 0;
    let unassigned = 0;
    const today = new Date().toISOString().slice(0, 10);
    let callbacksToday = 0;
    let callbacksOverdue = 0;

    for (const c of data.customers) {
      byStatus[c.status] = (byStatus[c.status] ?? 0) + 1;
      if (c.assignedOperatorId) assigned++;
      else unassigned++;
      if (c.callbackDate) {
        const d = c.callbackDate.slice(0, 10);
        if (d === today) callbacksToday++;
        else if (d < today && c.status !== "doimiy_mijoz" && c.status !== "rad_etdi")
          callbacksOverdue++;
      }
    }

    return {
      total: data.customers.length,
      byStatus,
      assigned,
      unassigned,
      callbacksToday,
      callbacksOverdue,
    };
  }, [data.customers]);

  const recent = useMemo(
    () =>
      [...data.customers]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6),
    [data.customers]
  );

  const todaysCallbacks = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return data.customers
      .filter((c) => c.callbackDate?.slice(0, 10) === today)
      .sort((a, b) => (a.callbackDate ?? "").localeCompare(b.callbackDate ?? ""));
  }, [data.customers]);

  const operators = data.employees.filter((e) => e.role === "operator");

  if (!hydrated) {
    return <div className="text-slate-500">Yuklanmoqda...</div>;
  }

  return (
    <div>
      <PageHeader
        title="Boshqaruv paneli"
        subtitle="Bugungi ish tasviri va xodimlar yuklamasi"
        action={
          <>
            <Link href="/mijozlar/import" className="btn-secondary">
              ⬆ Excel import
            </Link>
            <Link href="/mijozlar/yangi" className="btn-primary">
              + Yangi mijoz
            </Link>
          </>
        }
      />

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Jami mijozlar" value={stats.total} accent="text-brand-700" emoji="👥" />
        <StatCard
          label="Bugun qayta qo'ng'iroq"
          value={stats.callbacksToday}
          accent="text-amber-700"
          emoji="📞"
          href="/mijozlar?filter=callback_today"
        />
        <StatCard
          label="Muddati o'tgan"
          value={stats.callbacksOverdue}
          accent="text-rose-700"
          emoji="⏰"
          href="/mijozlar?filter=overdue"
        />
        <StatCard
          label="Biriktirilmagan"
          value={stats.unassigned}
          accent="text-slate-700"
          emoji="🆓"
          href="/mijozlar?filter=unassigned"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Status breakdown */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Mijozlar holati bo'yicha</h2>
            <Link href="/mijozlar" className="text-sm text-brand-600 hover:underline">
              Hammasini ko'rish →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(stats.byStatus) as CustomerStatus[]).map((s) => (
              <Link
                key={s}
                href={`/mijozlar?status=${s}`}
                className="rounded-lg border border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 p-3 transition"
              >
                <div className="text-2xl font-bold text-slate-900">{stats.byStatus[s]}</div>
                <div className="text-xs text-slate-500 mt-0.5">{STATUS_LABELS[s]}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Operators load */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Operatorlar yuklamasi</h2>
            <Link href="/xodimlar" className="text-sm text-brand-600 hover:underline">
              Boshqarish →
            </Link>
          </div>
          <ul className="space-y-2">
            {operators.length === 0 && (
              <li className="text-sm text-slate-500">Hali operator yo'q.</li>
            )}
            {operators.map((op) => {
              const count = data.customers.filter((c) => c.assignedOperatorId === op.id).length;
              const active = data.customers.filter(
                (c) =>
                  c.assignedOperatorId === op.id &&
                  c.status !== "doimiy_mijoz" &&
                  c.status !== "rad_etdi"
              ).length;
              return (
                <li
                  key={op.id}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-semibold flex items-center justify-center text-sm shrink-0">
                      {op.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{op.name}</div>
                      <div className="text-xs text-slate-500">
                        {active} faol · {count} jami
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/mijozlar?operator=${op.id}`}
                    className="text-xs text-brand-600 hover:underline shrink-0"
                  >
                    Ro'yxat
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Today's callbacks */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Bugungi qo'ng'iroqlar</h2>
          {todaysCallbacks.length === 0 ? (
            <div className="text-sm text-slate-500 py-4 text-center">
              Bugun rejalashtirilgan qo'ng'iroq yo'q.
            </div>
          ) : (
            <ul className="space-y-2">
              {todaysCallbacks.map((c) => (
                <Link
                  key={c.id}
                  href={`/mijozlar/${c.id}`}
                  className="block p-2.5 rounded-lg hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-sm text-slate-800 truncate">{c.fullName}</div>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{c.phone}</div>
                </Link>
              ))}
            </ul>
          )}
        </div>

        {/* Recent activity */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="section-title mb-4">So'nggi o'zgarishlar</h2>
          {recent.length === 0 ? (
            <div className="text-sm text-slate-500 py-8 text-center">
              <div className="text-3xl mb-2">📋</div>
              Hozircha mijoz yo'q.{" "}
              <Link href="/mijozlar/yangi" className="text-brand-600 hover:underline">
                Birinchi mijoz qo'shing
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((c) => {
                const op = data.employees.find((e) => e.id === c.assignedOperatorId);
                return (
                  <li key={c.id}>
                    <Link
                      href={`/mijozlar/${c.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 truncate">{c.fullName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {c.phone} {op && `· ${op.name}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <StatusBadge status={c.status} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
        <QuickLink href="/skript" emoji="📞" title="Skript" desc="7 bosqichli qo'ng'iroq" />
        <QuickLink href="/muammolar" emoji="⚠️" title="Muammolar" desc="7 muammo + yechim" />
        <QuickLink href="/shablonlar" emoji="📝" title="Shablonlar" desc="Tayyor xabarlar" />
        <QuickLink href="/raqobat" emoji="💎" title="Raqobat" desc="Taqqoslama jadval" />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  emoji,
  href,
}: {
  label: string;
  value: number;
  accent: string;
  emoji: string;
  href?: string;
}) {
  const inner = (
    <div className="card p-4 hover:shadow-md hover:-translate-y-0.5 transition">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</div>
        <div className="text-xl">{emoji}</div>
      </div>
      <div className={`text-3xl font-bold mt-2 ${accent}`}>{value}</div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function QuickLink({
  href,
  emoji,
  title,
  desc,
}: {
  href: string;
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="card p-4 flex items-center gap-3 hover:shadow-md hover:-translate-y-0.5 hover:border-brand-200 transition"
    >
      <div className="w-11 h-11 rounded-lg bg-brand-50 flex items-center justify-center text-xl">
        {emoji}
      </div>
      <div>
        <div className="font-semibold text-slate-900">{title}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
    </Link>
  );
}
