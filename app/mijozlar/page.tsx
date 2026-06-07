"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useAppData, useHydrated } from "@/lib/storage";
import { ALL_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { CustomerStatus, Customer } from "@/lib/types";

export default function CustomersListPage() {
  return (
    <Suspense fallback={<div className="text-slate-500">Yuklanmoqda...</div>}>
      <CustomersListInner />
    </Suspense>
  );
}

function CustomersListInner() {
  const hydrated = useHydrated();
  const data = useAppData();
  const params = useSearchParams();
  const router = useRouter();

  const initialStatus = params.get("status") as CustomerStatus | null;
  const initialOperator = params.get("operator");
  const initialFilter = params.get("filter");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "all">(
    initialStatus ?? "all"
  );
  const [operatorFilter, setOperatorFilter] = useState<string>(initialOperator ?? "all");
  const [specialFilter, setSpecialFilter] = useState<string | null>(initialFilter);
  const [sortBy, setSortBy] = useState<"updated" | "created" | "name" | "callback">("updated");

  const filtered = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    let list = data.customers;

    if (statusFilter !== "all") list = list.filter((c) => c.status === statusFilter);

    if (operatorFilter === "unassigned") list = list.filter((c) => !c.assignedOperatorId);
    else if (operatorFilter !== "all")
      list = list.filter((c) => c.assignedOperatorId === operatorFilter);

    if (specialFilter === "callback_today")
      list = list.filter((c) => c.callbackDate?.slice(0, 10) === today);
    else if (specialFilter === "overdue")
      list = list.filter(
        (c) =>
          c.callbackDate &&
          c.callbackDate.slice(0, 10) < today &&
          c.status !== "doimiy_mijoz" &&
          c.status !== "rad_etdi"
      );
    else if (specialFilter === "unassigned")
      list = list.filter((c) => !c.assignedOperatorId);

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.extraPhone ?? "").toLowerCase().includes(q) ||
          (c.region ?? "").toLowerCase().includes(q) ||
          (c.notes ?? "").toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    if (sortBy === "updated") sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    else if (sortBy === "created") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortBy === "name") sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
    else if (sortBy === "callback")
      sorted.sort((a, b) => (a.callbackDate ?? "z").localeCompare(b.callbackDate ?? "z"));
    return sorted;
  }, [data.customers, statusFilter, operatorFilter, specialFilter, query, sortBy]);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  const hasFilters = statusFilter !== "all" || operatorFilter !== "all" || specialFilter || query;

  return (
    <div>
      <PageHeader
        title="Mijozlar"
        subtitle={`${filtered.length} ta mijoz${
          filtered.length !== data.customers.length ? ` (jami ${data.customers.length})` : ""
        }`}
        action={
          <>
            <Link href="/mijozlar/import" className="btn-secondary">
              ⬆ Excel'dan import
            </Link>
            <Link href="/mijozlar/yangi" className="btn-primary">
              + Yangi mijoz
            </Link>
          </>
        }
      />

      {/* Filters */}
      <div className="card p-4 mb-4">
        <div className="grid lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <input
              type="text"
              placeholder="Ism, telefon, viloyat bo'yicha qidirish..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input"
            />
          </div>
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as CustomerStatus | "all");
                setSpecialFilter(null);
              }}
              className="input"
            >
              <option value="all">Barcha holatlar</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <select
              value={operatorFilter}
              onChange={(e) => setOperatorFilter(e.target.value)}
              className="input"
            >
              <option value="all">Barcha xodimlar</option>
              <option value="unassigned">Biriktirilmagan</option>
              {data.employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="input"
            >
              <option value="updated">So'nggi o'zgarish</option>
              <option value="created">Qo'shilgan sana</option>
              <option value="name">Ism (A-Z)</option>
              <option value="callback">Qayta qo'ng'iroq</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {specialFilter && (
              <span className="chip bg-amber-50 text-amber-700">
                {specialFilter === "callback_today" && "Bugungi qo'ng'iroq"}
                {specialFilter === "overdue" && "Muddati o'tgan"}
                {specialFilter === "unassigned" && "Biriktirilmagan"}
              </span>
            )}
            <button
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setOperatorFilter("all");
                setSpecialFilter(null);
                router.replace("/mijozlar");
              }}
              className="text-slate-500 hover:text-slate-700 underline"
            >
              Filtrlarni tozalash
            </button>
          </div>
        )}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <div className="font-medium text-slate-700">
            {data.customers.length === 0
              ? "Hozircha mijoz yo'q"
              : "Filtrga mos mijoz topilmadi"}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {data.customers.length === 0
              ? "Birinchi mijozni qo'shishni boshlang"
              : "Filtrlarni o'zgartirib ko'ring"}
          </p>
          {data.customers.length === 0 && (
            <Link href="/mijozlar/yangi" className="btn-primary mt-4 inline-flex">
              + Yangi mijoz qo'shish
            </Link>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <th className="px-4 py-3">Mijoz</th>
                <th className="px-4 py-3 hidden md:table-cell">Telefon</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3 hidden lg:table-cell">Operator</th>
                <th className="px-4 py-3 hidden lg:table-cell">Qayta qo'ng'iroq</th>
                <th className="px-4 py-3 hidden md:table-cell">Yangilangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <CustomerRow key={c.id} customer={c} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CustomerRow({ customer }: { customer: Customer }) {
  const data = useAppData();
  const op = data.employees.find((e) => e.id === customer.assignedOperatorId);
  const today = new Date().toISOString().slice(0, 10);
  const isOverdue =
    customer.callbackDate &&
    customer.callbackDate.slice(0, 10) < today &&
    customer.status !== "doimiy_mijoz" &&
    customer.status !== "rad_etdi";

  return (
    <tr className="hover:bg-slate-50 transition">
      <td className="px-4 py-3">
        <Link href={`/mijozlar/${customer.id}`} className="block">
          <div className="font-medium text-slate-900">{customer.fullName}</div>
          <div className="text-xs text-slate-500 md:hidden">{customer.phone}</div>
          {customer.region && (
            <div className="text-xs text-slate-500 hidden md:block">{customer.region}</div>
          )}
        </Link>
      </td>
      <td className="px-4 py-3 hidden md:table-cell">
        <a href={`tel:${customer.phone}`} className="text-sm text-slate-700 hover:text-brand-600">
          {customer.phone}
        </a>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={customer.status} />
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        {op ? (
          <span className="text-sm text-slate-700">{op.name}</span>
        ) : (
          <span className="text-xs text-slate-400 italic">biriktirilmagan</span>
        )}
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        {customer.callbackDate ? (
          <span
            className={`text-sm ${
              isOverdue ? "text-rose-600 font-medium" : "text-slate-700"
            }`}
          >
            {formatDate(customer.callbackDate)}
            {isOverdue && " ⚠️"}
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
      <td className="px-4 py-3 hidden md:table-cell text-sm text-slate-500">
        {formatDate(customer.updatedAt)}
      </td>
    </tr>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" });
}
