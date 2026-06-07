"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import {
  addEmployee,
  deleteEmployee,
  isUsernameTaken,
  updateEmployee,
  useAppData,
  useHydrated,
} from "@/lib/storage";
import {
  hashPassword,
  resetPasswordByManager,
  useCurrentUser,
} from "@/lib/auth";
import type { Employee, EmployeeRole, Customer } from "@/lib/types";

export default function EmployeesPage() {
  const hydrated = useHydrated();
  const data = useAppData();
  const me = useCurrentUser();
  const [addOpen, setAddOpen] = useState(false);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [resetEmp, setResetEmp] = useState<Employee | null>(null);
  const [tab, setTab] = useState<"all" | "manager" | "operator">("all");

  const filtered = useMemo(() => {
    if (tab === "all") return data.employees;
    return data.employees.filter((e) => e.role === tab);
  }, [data.employees, tab]);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;
  if (me?.role !== "manager") {
    return (
      <div className="card p-10 text-center max-w-md mx-auto">
        <div className="text-3xl mb-2">🔒</div>
        <div className="font-semibold text-slate-800">Ruxsat yo'q</div>
        <p className="text-sm text-slate-500 mt-1">
          Bu sahifa faqat boshqaruvchi uchun.
        </p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`Xodimlar (${data.employees.length})`}
        subtitle="Boshqaruvchi va operatorlar — login parollarni boshqarish"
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
            isCurrent={me?.id === e.id}
            customers={data.customers}
            onEdit={() => setEditEmp(e)}
            onReset={() => setResetEmp(e)}
          />
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Yangi xodim qo'shish">
        <EmployeeForm
          mode="create"
          onCancel={() => setAddOpen(false)}
          onSubmit={async (v: EmployeeFormValues, password: string) => {
            if (!password || password.length < 4) {
              return { ok: false, error: "Parol kamida 4 ta belgi" };
            }
            if (isUsernameTaken(v.username)) {
              return { ok: false, error: "Bu login band" };
            }
            const passwordHash = await hashPassword(password);
            addEmployee({
              ...v,
              passwordHash,
              mustChangePassword: true,
            });
            setAddOpen(false);
            return { ok: true };
          }}
        />
      </Modal>

      <Modal open={!!editEmp} onClose={() => setEditEmp(null)} title="Xodimni tahrirlash">
        {editEmp && (
          <EmployeeForm
            mode="edit"
            initial={editEmp}
            onCancel={() => setEditEmp(null)}
            onSubmit={async (v: EmployeeFormValues) => {
              if (isUsernameTaken(v.username, editEmp.id)) {
                return { ok: false, error: "Bu login band" };
              }
              updateEmployee(editEmp.id, {
                name: v.name,
                role: v.role,
                username: v.username,
                phone: v.phone,
                active: v.active,
              });
              setEditEmp(null);
              return { ok: true };
            }}
            onDelete={
              editEmp.id === me?.id
                ? undefined
                : () => {
                    if (
                      confirm(
                        `${editEmp.name} xodimini o'chirasizmi?\nBiriktirilgan mijozlar biriktirilmagan holatga o'tadi.`
                      )
                    ) {
                      deleteEmployee(editEmp.id);
                      setEditEmp(null);
                    }
                  }
            }
          />
        )}
      </Modal>

      <Modal open={!!resetEmp} onClose={() => setResetEmp(null)} title="Parolni tiklash" size="sm">
        {resetEmp && (
          <ResetPasswordForm
            employee={resetEmp}
            managerId={me!.id}
            onCancel={() => setResetEmp(null)}
            onDone={() => setResetEmp(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function EmployeeCard({
  employee,
  isCurrent,
  customers,
  onEdit,
  onReset,
}: {
  employee: Employee;
  isCurrent: boolean;
  customers: Customer[];
  onEdit: () => void;
  onReset: () => void;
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
    <div className="card p-5 card-hover relative">
      {isCurrent && (
        <span className="chip bg-emerald-100 text-emerald-700 absolute top-3 right-3">
          siz
        </span>
      )}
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
        <div className="text-[11px] text-slate-400 mt-0.5">@{employee.username}</div>
        {!employee.active && (
          <span className="chip bg-slate-100 text-slate-600 mt-2">faol emas</span>
        )}
        {employee.mustChangePassword && (
          <span className="chip bg-amber-50 text-amber-700 mt-2">parol o'zgartirilmagan</span>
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

      <div className="flex items-center gap-2 pt-3 border-t border-slate-100 text-xs">
        <Link
          href={`/mijozlar?operator=${employee.id}`}
          className="flex-1 text-center font-medium text-brand-700 hover:text-brand-800 hover:underline"
        >
          Mijozlari ({mine.length})
        </Link>
        <button
          onClick={onEdit}
          className="font-medium text-slate-600 hover:text-slate-900"
        >
          Tahrir
        </button>
        <button
          onClick={onReset}
          className="font-medium text-amber-700 hover:text-amber-800"
        >
          Parol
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

type EmployeeFormSubmit =
  | ((v: EmployeeFormValues, password: string) => Promise<{ ok: boolean; error?: string }>)
  | ((v: EmployeeFormValues) => Promise<{ ok: boolean; error?: string }>);

interface EmployeeFormValues {
  name: string;
  role: EmployeeRole;
  username: string;
  phone?: string;
  active: boolean;
}

function EmployeeForm({
  mode,
  initial,
  onSubmit,
  onCancel,
  onDelete,
}: {
  mode: "create" | "edit";
  initial?: Employee;
  onSubmit: EmployeeFormSubmit;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState<EmployeeRole>(initial?.role ?? "operator");
  const [username, setUsername] = useState(initial?.username ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Ism shart");
      return;
    }
    if (!username.trim() || !/^[a-z0-9_.]+$/i.test(username.trim())) {
      setError("Login lotin harf/raqam/underscore bo'lishi kerak");
      return;
    }
    setBusy(true);
    const values: EmployeeFormValues = {
      name: name.trim(),
      role,
      username: username.trim().toLowerCase(),
      phone: phone.trim() || undefined,
      active,
    };
    let result: { ok: boolean; error?: string };
    if (mode === "create") {
      result = await (onSubmit as (
        v: EmployeeFormValues,
        password: string
      ) => Promise<{ ok: boolean; error?: string }>)(values, password);
    } else {
      result = await (onSubmit as (v: EmployeeFormValues) => Promise<{ ok: boolean; error?: string }>)(values);
    }
    setBusy(false);
    if (!result.ok) setError(result.error ?? "Xato");
  }

  return (
    <form onSubmit={handle} className="space-y-4">
      <div>
        <label className="label">To'liq ism *</label>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="label">Login *</label>
          <input
            className="input font-mono"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="operator5"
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
      </div>

      {mode === "create" && (
        <div>
          <label className="label">Boshlang'ich parol *</label>
          <input
            type="text"
            className="input font-mono"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="kamida 4 ta belgi"
            minLength={4}
          />
          <div className="text-[11px] text-slate-500 mt-1">
            Xodim birinchi marta kirgandan keyin parolni o'zgartirishi so'raladi.
          </div>
        </div>
      )}

      <div>
        <label className="label">Telefon</label>
        <input
          className="input"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer text-sm">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="rounded"
        />
        Faol xodim (login qila oladi)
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
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Bekor qilish
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>
    </form>
  );
}

function ResetPasswordForm({
  employee,
  managerId,
  onCancel,
  onDone,
}: {
  employee: Employee;
  managerId: string;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = await resetPasswordByManager(managerId, employee.id, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Xato");
      return;
    }
    setSuccess(true);
    setTimeout(onDone, 1500);
  }

  return (
    <form onSubmit={handle} className="space-y-4">
      <div className="text-sm text-slate-700">
        <b>{employee.name}</b> (@{employee.username}) uchun yangi parol o'rnatasiz.
        Xodim keyingi kirishda parolni o'zgartirishi so'raladi.
      </div>
      <div>
        <label className="label">Yangi parol</label>
        <input
          type="text"
          className="input font-mono"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="kamida 4 ta belgi"
          minLength={4}
          required
          autoFocus
        />
      </div>
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-sm">
          ✓ Parol tiklandi. Xodimga yangi parolni ayting: <b className="font-mono">{password}</b>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Yopish
        </button>
        <button type="submit" disabled={busy || success} className="btn-primary">
          {busy ? "..." : "Parolni o'rnatish"}
        </button>
      </div>
    </form>
  );
}
