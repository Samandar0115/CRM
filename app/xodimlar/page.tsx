"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import {
  addEmployee,
  deleteEmployee,
  updateEmployee,
  useAppData,
  useHydrated,
} from "@/lib/storage";
import type { Employee, EmployeeRole, Customer } from "@/lib/types";

export default function EmployeesPage() {
  const hydrated = useHydrated();
  const data = useAppData();
  const [addOpen, setAddOpen] = useState(false);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [tab, setTab] = useState<"all" | "manager" | "operator">("all");

  const filtered = useMemo(() => {
    if (tab === "all") return data.employees;
    return data.employees.filter((e) => e.role === tab);
  }, [data.employees, tab]);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  return (
    <div>
      <PageHeader
        title={`Xodimlar (${data.employees.length})`}
        subtitle="Boshqaruvchi va operatorlar — mijozlar yuklamasi"
        action={
          <>
            <div className="hidden sm:flex items-center rounded-xl bg-slate-100 p-1">
              {(["all", "manager", "operator"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    tab === t
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {t === "all" && "Hammasi"}
                  {t === "manager" && "Boshqaruvchi"}
                  {t === "operator" && "Operator"}
                </button>
              ))}
            </div>
            <button onClick={() => setAddOpen(true)} className="btn-primary">
              + Xodim qo'shish
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((e) => (
          <EmployeeCard
            key={e.id}
            employee={e}
            customers={data.customers}
            onEdit={() => setEditEmp(e)}
          />
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Yangi xodim qo'shish">
        <EmployeeForm
          onCancel={() => setAddOpen(false)}
          onSubmit={(v) => {
            addEmployee(v);
            setAddOpen(false);
          }}
        />
      </Modal>

      <Modal open={!!editEmp} onClose={() => setEditEmp(null)} title="Xodimni tahrirlash">
        {editEmp && (
          <EmployeeForm
            initial={editEmp}
            onCancel={() => setEditEmp(null)}
            onSubmit={(v) => {
              updateEmployee(editEmp.id, v);
              setEditEmp(null);
            }}
            onDelete={() => {
              if (
                confirm(
                  `${editEmp.name} xodimini o'chirasizmi?\nBiriktirilgan mijozlar — biriktirilmagan holatga o'tadi.`
                )
              ) {
                deleteEmployee(editEmp.id);
                setEditEmp(null);
              }
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function EmployeeCard({
  employee,
  customers,
  onEdit,
}: {
  employee: Employee;
  customers: Customer[];
  onEdit: () => void;
}) {
  const mine = customers.filter((c) => c.assignedOperatorId === employee.id);
  const active = mine.filter(
    (c) => c.status !== "doimiy_mijoz" && c.status !== "rad_etdi"
  ).length;
  const won = mine.filter(
    (c) => c.status === "doimiy_mijoz" || c.status === "buyurtma_boshladi"
  ).length;
  const rejected = mine.filter((c) => c.status === "rad_etdi").length;

  const initials = employee.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const gradient =
    employee.role === "manager"
      ? "from-amber-300 to-amber-500"
      : "from-brand-300 to-brand-500";

  return (
    <div className="card p-5 card-hover">
      <div className="flex flex-col items-center text-center mb-4">
        <div
          className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} text-white font-bold text-lg flex items-center justify-center mb-3 shadow-sm`}
        >
          {initials || employee.name.charAt(0).toUpperCase()}
        </div>
        <div className="font-semibold text-slate-900">{employee.name}</div>
        <div className="text-xs text-slate-500 mt-0.5">
          {employee.role === "manager" ? "Boshqaruvchi" : "Operator"}
        </div>
        {!employee.active && (
          <span className="chip bg-slate-100 text-slate-600 mt-2">faol emas</span>
        )}
        {employee.phone && (
          <div className="text-xs text-slate-500 mt-1.5">{employee.phone}</div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 mb-4 pt-4 border-t border-slate-100">
        <Stat value={active} label="Faol" color="text-brand-700" />
        <Stat value={won} label="Yutilgan" color="text-emerald-700" />
        <Stat value={rejected} label="Rad" color="text-rose-600" />
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
        <Link
          href={`/mijozlar?operator=${employee.id}`}
          className="flex-1 text-center text-xs font-medium text-brand-700 hover:text-brand-800 hover:underline"
        >
          Mijozlari ({mine.length})
        </Link>
        <button
          onClick={onEdit}
          className="text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          Tahrir
        </button>
      </div>
    </div>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="text-center">
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium mt-0.5">
        {label}
      </div>
    </div>
  );
}

function EmployeeForm({
  initial,
  onSubmit,
  onCancel,
  onDelete,
}: {
  initial?: Employee;
  onSubmit: (v: Omit<Employee, "id" | "createdAt">) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState<EmployeeRole>(initial?.role ?? "operator");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [error, setError] = useState<string | null>(null);

  function handle(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Ism shart");
      return;
    }
    onSubmit({
      name: name.trim(),
      role,
      phone: phone.trim() || undefined,
      active,
    });
  }

  return (
    <form onSubmit={handle} className="space-y-4">
      <div>
        <label className="label">Ism *</label>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="To'liq ism"
          autoFocus
        />
      </div>
      <div>
        <label className="label">Lavozim</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as EmployeeRole)}
          className="input"
        >
          <option value="operator">Operator</option>
          <option value="manager">Boshqaruvchi</option>
        </select>
      </div>
      <div>
        <label className="label">Telefon</label>
        <input
          className="input"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(ixtiyoriy)"
        />
      </div>
      <label className="flex items-center gap-2 cursor-pointer text-sm">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="rounded"
        />
        Faol xodim
      </label>
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between pt-2">
        {onDelete ? (
          <button type="button" onClick={onDelete} className="text-sm text-rose-600 hover:underline">
            O'chirish
          </button>
        ) : <span />}
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Bekor qilish
          </button>
          <button type="submit" className="btn-primary">
            Saqlash
          </button>
        </div>
      </div>
    </form>
  );
}
