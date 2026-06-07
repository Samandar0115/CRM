"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import PageHeader from "@/components/PageHeader";
import { addCustomer, useAppData, useHydrated } from "@/lib/storage";
import { useCurrentUser } from "@/lib/auth";
import type { Customer } from "@/lib/types";

type RawRow = Record<string, unknown>;

interface ParsedRow {
  rowIndex: number;
  fullName: string;
  phone: string;
  orderCount?: string;
  region?: string;
  notes?: string;
  raw: RawRow;
  errors: string[];
  willImport: boolean;
}

const NAME_KEYS = [
  "ism", "name", "fio", "fish", "f.i.o", "full name", "fullname",
  "mijoz", "mijoz ismi", "ism familiya", "to'liq ism", "toliq ism",
  "client", "клиент", "имя",
];
const PHONE_KEYS = [
  "telefon", "tel", "phone", "raqam", "mobil", "mobile",
  "telefon raqami", "tel raqam", "номер", "телефон",
];
const ORDER_KEYS = [
  "zakaz", "zakazlar", "buyurtma", "buyurtmalar", "buyurtma soni",
  "order", "orders", "order count", "ordercount",
  "qancha zakaz", "zakaz soni", "заказ", "заказы",
];
const REGION_KEYS = [
  "viloyat", "shahar", "manzil", "region", "city", "address", "город", "регион",
];

function pickField(row: RawRow, keys: string[]): string | undefined {
  const map = new Map<string, unknown>();
  for (const k of Object.keys(row)) {
    map.set(k.toString().trim().toLowerCase(), row[k]);
  }
  for (const k of keys) {
    const val = map.get(k.toLowerCase());
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return undefined;
}

function normalizePhone(input: string): string {
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = "+" + digits.slice(2);
  if (!digits.startsWith("+")) {
    if (digits.length === 9) digits = "+998" + digits;
    else if (digits.length === 12 && digits.startsWith("998")) digits = "+" + digits;
    else if (digits.length === 13 && digits.startsWith("998")) digits = "+" + digits;
  }
  return digits;
}

function parseRows(rows: RawRow[]): ParsedRow[] {
  return rows.map((raw, i) => {
    const fullName = pickField(raw, NAME_KEYS) ?? "";
    const phoneRaw = pickField(raw, PHONE_KEYS) ?? "";
    const orderCount = pickField(raw, ORDER_KEYS);
    const region = pickField(raw, REGION_KEYS);

    const phone = phoneRaw ? normalizePhone(phoneRaw) : "";
    const errors: string[] = [];
    if (!fullName.trim()) errors.push("ism yo'q");
    if (!phone) errors.push("telefon yo'q");
    else if (phone.replace(/\D/g, "").length < 9) errors.push("telefon noto'g'ri");

    const notes = orderCount ? `Bizdan oldin ${orderCount} ta buyurtma bergan.` : undefined;

    return {
      rowIndex: i + 2,
      fullName: fullName.trim(),
      phone,
      orderCount,
      region: region?.trim(),
      notes,
      raw,
      errors,
      willImport: errors.length === 0,
    };
  });
}

export default function ImportCustomersPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const data = useAppData();
  const user = useCurrentUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<number | null>(null);
  const [defaultOperator, setDefaultOperator] = useState<string>("");

  const existingPhones = useMemo(() => {
    const set = new Set<string>();
    for (const c of data.customers) {
      set.add(c.phone.replace(/\D/g, ""));
    }
    return set;
  }, [data.customers]);

  const stats = useMemo(() => {
    const total = rows.length;
    const ready = rows.filter((r) => r.willImport).length;
    const withErrors = rows.filter((r) => r.errors.length > 0).length;
    const duplicates = rows.filter(
      (r) => r.willImport && existingPhones.has(r.phone.replace(/\D/g, ""))
    ).length;
    return { total, ready, withErrors, duplicates };
  }, [rows, existingPhones]);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  function handleFile(file: File) {
    setParseError(null);
    setImported(null);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buf = e.target?.result;
        if (!buf) throw new Error("Fayl o'qilmadi");
        const wb = XLSX.read(buf, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<RawRow>(ws, { defval: "" });
        if (json.length === 0) {
          setParseError("Faylda ma'lumot topilmadi");
          setRows([]);
          return;
        }
        setRows(parseRows(json));
      } catch (err) {
        setParseError(
          err instanceof Error ? err.message : "Fayl noto'g'ri formatda"
        );
        setRows([]);
      }
    };
    reader.onerror = () => setParseError("Fayl o'qilmadi");
    reader.readAsArrayBuffer(file);
  }

  function handleImport(skipDuplicates: boolean) {
    setImporting(true);
    let count = 0;
    const skipPhones = new Set(existingPhones);

    for (const r of rows) {
      if (!r.willImport) continue;
      const phoneDigits = r.phone.replace(/\D/g, "");
      if (skipDuplicates && skipPhones.has(phoneDigits)) continue;
      const newCustomer: Omit<Customer, "id" | "createdAt" | "updatedAt" | "interactions"> = {
        fullName: r.fullName,
        phone: r.phone,
        region: r.region,
        assignedOperatorId: defaultOperator || undefined,
        status: "yangi",
        appsToTeach: [],
        notes: r.notes ?? "",
      };
      addCustomer(newCustomer);
      skipPhones.add(phoneDigits);
      count++;
    }
    setImporting(false);
    setImported(count);
    setTimeout(() => {
      router.push("/mijozlar");
    }, 2000);
  }

  function downloadTemplate() {
    const ws = XLSX.utils.json_to_sheet([
      {
        "Ism": "Aliyev Vali",
        "Telefon": "+998 90 123 45 67",
        "Buyurtma soni": 12,
        "Viloyat": "Toshkent shahri",
      },
      {
        "Ism": "Karimova Aziza",
        "Telefon": "+998 91 234 56 78",
        "Buyurtma soni": 5,
        "Viloyat": "Samarqand",
      },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Leadlar");
    XLSX.writeFile(wb, "iPost-VIP-leadlar-namuna.xlsx");
  }

  return (
    <div>
      <PageHeader
        title="Excel'dan mijozlarni import qilish"
        subtitle="Lead ro'yxatini Excel/CSV fayldan bir martada yuklang"
        breadcrumb={[{ label: "Mijozlar", href: "/mijozlar" }, { label: "Import" }]}
      />

      {/* Step 1: Upload */}
      <div className="card p-6 mb-4">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
            1
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Faylni tanlang</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Excel (.xlsx, .xls) yoki CSV (.csv) fayl. Birinchi qator — ustun nomlari.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            className="hidden"
          />
          <button onClick={() => fileRef.current?.click()} className="btn-primary">
            📂 Excel/CSV fayl tanlash
          </button>
          <button onClick={downloadTemplate} className="btn-secondary">
            ⬇ Namuna faylni yuklab olish
          </button>
          {fileName && (
            <span className="text-sm text-slate-600">
              📄 <b>{fileName}</b>
            </span>
          )}
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-3">
            <div className="font-semibold text-emerald-800 mb-1">✓ Kutilayotgan ustunlar:</div>
            <ul className="text-emerald-900/80 space-y-0.5">
              <li>• <b>Ism</b> / <b>FIO</b> / <b>Full name</b> — mijoz ismi (majburiy)</li>
              <li>• <b>Telefon</b> / <b>Phone</b> / <b>Raqam</b> — telefon (majburiy)</li>
              <li>• <b>Buyurtma soni</b> / <b>Zakaz</b> / <b>Order</b> — nechta buyurtma bergan</li>
              <li>• <b>Viloyat</b> / <b>Shahar</b> / <b>Region</b> — manzil (ixtiyoriy)</li>
            </ul>
          </div>
          <div className="bg-amber-50/60 border border-amber-100 rounded-lg p-3">
            <div className="font-semibold text-amber-800 mb-1">📌 Eslatma:</div>
            <ul className="text-amber-900/80 space-y-0.5">
              <li>• Telefon avtomatik +998 formatga keltiriladi</li>
              <li>• Buyurtma soni mijoz izohiga yoziladi</li>
              <li>• Allaqachon bazada bor telefonlar takror qo'shilmaydi</li>
              <li>• Ustun nomlari uzbekcha/inglizcha/ruscha bo'lishi mumkin</li>
            </ul>
          </div>
        </div>

        {parseError && (
          <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-sm">
            ✗ {parseError}
          </div>
        )}
      </div>

      {/* Step 2: Preview */}
      {rows.length > 0 && (
        <div className="card p-6 mb-4">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
              2
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-slate-900">
                Tekshirish ({stats.total} qator)
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Ma'lumotlar to'g'riligini tekshiring
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            <MiniStat value={stats.total} label="Jami qator" color="text-slate-700" />
            <MiniStat value={stats.ready} label="Tayyor" color="text-emerald-700" />
            <MiniStat value={stats.duplicates} label="Takror" color="text-amber-700" />
            <MiniStat value={stats.withErrors} label="Xatolik" color="text-rose-700" />
          </div>

          <div>
            <label className="label">Barchani biriktirish (ixtiyoriy)</label>
            <select
              value={defaultOperator}
              onChange={(e) => setDefaultOperator(e.target.value)}
              className="input max-w-md"
            >
              <option value="">— Hech kimga biriktirilmasin —</option>
              {data.employees
                .filter((e) => e.active)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.role === "manager" ? "Boshqaruvchi" : "Operator"})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Import qilingan barcha mijozlar shu xodimga biriktiriladi
            </p>
          </div>

          <div className="mt-5 overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-y border-slate-200">
                <tr className="text-left text-xs uppercase text-slate-500">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Ism</th>
                  <th className="px-3 py-2 font-semibold">Telefon</th>
                  <th className="px-3 py-2 font-semibold">Buyurtma</th>
                  <th className="px-3 py-2 font-semibold">Viloyat</th>
                  <th className="px-3 py-2 font-semibold">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.slice(0, 50).map((r) => {
                  const dup = existingPhones.has(r.phone.replace(/\D/g, ""));
                  return (
                    <tr key={r.rowIndex} className={r.errors.length > 0 ? "bg-rose-50/40" : ""}>
                      <td className="px-3 py-2 text-slate-400">{r.rowIndex}</td>
                      <td className="px-3 py-2 font-medium text-slate-800">{r.fullName || <em className="text-rose-500">yo'q</em>}</td>
                      <td className="px-3 py-2 font-mono text-xs text-slate-700">{r.phone || <em className="text-rose-500">yo'q</em>}</td>
                      <td className="px-3 py-2 text-slate-600">{r.orderCount ?? "—"}</td>
                      <td className="px-3 py-2 text-slate-600">{r.region ?? "—"}</td>
                      <td className="px-3 py-2">
                        {r.errors.length > 0 ? (
                          <span className="chip bg-rose-100 text-rose-700">{r.errors.join(", ")}</span>
                        ) : dup ? (
                          <span className="chip bg-amber-100 text-amber-700">takror</span>
                        ) : (
                          <span className="chip bg-emerald-100 text-emerald-700">tayyor</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {rows.length > 50 && (
              <div className="text-xs text-slate-500 px-3 py-2">
                ... va yana {rows.length - 50} qator
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Import */}
      {rows.length > 0 && stats.ready > 0 && imported === null && (
        <div className="card p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
              3
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-slate-900">Import qilish</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {stats.ready - stats.duplicates} ta yangi mijoz qo'shiladi.{" "}
                {stats.duplicates > 0 && `${stats.duplicates} ta takrorlanuvchi o'tkazib yuboriladi.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleImport(true)}
              disabled={importing}
              className="btn-primary"
            >
              {importing ? "Import qilinmoqda..." : `${stats.ready - stats.duplicates} ta yangi mijozni qo'shish`}
            </button>
            {stats.duplicates > 0 && (
              <button
                onClick={() => handleImport(false)}
                disabled={importing}
                className="btn-secondary"
              >
                Takrorlarni ham qo'shish ({stats.ready} ta)
              </button>
            )}
          </div>
        </div>
      )}

      {imported !== null && (
        <div className="card p-6 bg-emerald-50 border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="text-3xl">✅</div>
            <div>
              <div className="font-semibold text-emerald-800">
                {imported} ta mijoz muvaffaqiyatli qo'shildi
              </div>
              <div className="text-sm text-emerald-700">
                Mijozlar ro'yxatiga yo'naltirilmoqdasiz...
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}
