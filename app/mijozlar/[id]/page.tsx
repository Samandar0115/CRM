"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";
import CustomerForm from "@/components/CustomerForm";
import InteractionForm from "@/components/InteractionForm";
import {
  addInteraction,
  deleteCustomer,
  deleteInteraction,
  updateCustomer,
  useAppData,
  useHydrated,
} from "@/lib/storage";
import {
  APP_LABELS,
  DELIVERY_LABELS,
  INTERACTION_LABELS,
  STATUS_LABELS,
  ALL_STATUSES,
} from "@/lib/constants";
import type { CustomerStatus } from "@/lib/types";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const data = useAppData();
  const customer = data.customers.find((c) => c.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;
  if (!customer) {
    return (
      <div className="card p-8 text-center">
        <div className="text-3xl mb-2">🔍</div>
        <div className="font-medium">Mijoz topilmadi</div>
        <Link href="/mijozlar" className="btn-secondary mt-4 inline-flex">
          ← Mijozlar ro'yxatiga
        </Link>
      </div>
    );
  }

  const operator = data.employees.find((e) => e.id === customer.assignedOperatorId);

  return (
    <div>
      <PageHeader
        title={customer.fullName}
        breadcrumb={[
          { label: "Mijozlar", href: "/mijozlar" },
          { label: customer.fullName },
        ]}
        action={
          <>
            <button onClick={() => setLogOpen(true)} className="btn-primary">
              + Aloqa yozish
            </button>
            <button onClick={() => setEditOpen(true)} className="btn-secondary">
              ✎ Tahrir
            </button>
          </>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick status bar */}
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <StatusBadge status={customer.status} />
              <select
                value={customer.status}
                onChange={(e) =>
                  updateCustomer(customer.id, {
                    status: e.target.value as CustomerStatus,
                  })
                }
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 cursor-pointer hover:bg-slate-100"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    Holatni o'zgartirish: {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              <Info label="Telefon" value={
                <a href={`tel:${customer.phone}`} className="text-brand-700 hover:underline">
                  {customer.phone}
                </a>
              } />
              {customer.extraPhone && (
                <Info label="Qo'shimcha telefon" value={
                  <a href={`tel:${customer.extraPhone}`} className="text-brand-700 hover:underline">
                    {customer.extraPhone}
                  </a>
                } />
              )}
              {customer.region && <Info label="Viloyat" value={customer.region} />}
              {customer.address && <Info label="Manzil" value={customer.address} />}
              <Info
                label="Biriktirilgan xodim"
                value={operator?.name ?? <span className="italic text-slate-400">biriktirilmagan</span>}
              />
              {customer.callbackDate && (
                <Info label="Qayta qo'ng'iroq" value={formatDate(customer.callbackDate)} />
              )}
              {customer.orderStartDate && (
                <Info label="Buyurtma boshlash sanasi" value={formatDate(customer.orderStartDate)} />
              )}
            </div>
          </div>

          {/* Service details */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Xizmat va o'rgatish</h3>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {customer.deliveryMethod && (
                <Info label="Yetkazib berish" value={DELIVERY_LABELS[customer.deliveryMethod]} />
              )}
              {customer.tariff && <Info label="Tarif" value={customer.tariff} />}
              {customer.preferredBranch && (
                <Info label="Filial" value={customer.preferredBranch} />
              )}
              {customer.monthlyOrderEstimate && (
                <Info label="Oylik buyurtma" value={customer.monthlyOrderEstimate} />
              )}
            </div>
            {customer.appsToTeach.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  O'rgatish kerak
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {customer.appsToTeach.map((a) => (
                    <span key={a} className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
                      {APP_LABELS[a]}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {customer.appsToTeach.length === 0 &&
              !customer.deliveryMethod &&
              !customer.tariff &&
              !customer.preferredBranch &&
              !customer.monthlyOrderEstimate && (
                <div className="text-sm text-slate-400 italic">
                  Xizmat ma'lumotlari hali kiritilmagan
                </div>
              )}
          </div>

          {/* VIP context */}
          {(customer.previousCompetitor || customer.problemType || customer.bonusOffered) && (
            <div className="card p-5">
              <h3 className="section-title mb-4">VIP konteksti</h3>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {customer.previousCompetitor && (
                  <Info label="Avvalgi raqobatchi" value={customer.previousCompetitor} />
                )}
                {customer.problemType && (
                  <Info label="Muammo turi" value={customer.problemType} />
                )}
                {customer.bonusOffered && (
                  <div className="sm:col-span-2">
                    <Info label="Taklif qilingan bonus" value={customer.bonusOffered} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {customer.notes && (
            <div className="card p-5">
              <h3 className="section-title mb-2">Izoh</h3>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {customer.notes}
              </p>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Aloqa tarixi</h3>
            <span className="text-xs text-slate-500">{customer.interactions.length} yozuv</span>
          </div>
          {customer.interactions.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">
              <div className="text-2xl mb-1">📭</div>
              Hali aloqa yo'q
            </div>
          ) : (
            <ol className="space-y-3">
              {customer.interactions.map((i) => {
                const op = data.employees.find((e) => e.id === i.operatorId);
                return (
                  <li key={i.id} className="relative pl-7 pb-3 border-l-2 border-slate-200 last:border-transparent">
                    <span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-brand-500 ring-4 ring-brand-50" />
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        {INTERACTION_LABELS[i.type]}
                      </span>
                      {i.scriptStage && (
                        <span className="chip bg-violet-50 text-violet-700">
                          Bosqich {i.scriptStage}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-800 font-medium">{i.outcome}</div>
                    {i.notes && (
                      <div className="text-xs text-slate-600 mt-1 whitespace-pre-wrap">{i.notes}</div>
                    )}
                    <div className="text-[11px] text-slate-400 mt-1.5 flex items-center justify-between gap-2">
                      <span>
                        {formatDateTime(i.date)}
                        {op && ` · ${op.name}`}
                      </span>
                      <button
                        onClick={() => {
                          if (confirm("Bu yozuvni o'chirasizmi?")) {
                            deleteInteraction(customer.id, i.id);
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="O'chirish"
                      >
                        ×
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      {/* Danger zone */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={() => setConfirmDelete(true)}
          className="text-sm text-rose-600 hover:text-rose-700 hover:underline"
        >
          Mijozni o'chirish
        </button>
      </div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Mijozni tahrirlash" size="xl">
        <CustomerForm
          initial={customer}
          submitLabel="Saqlash"
          onCancel={() => setEditOpen(false)}
          onSubmit={(v) => {
            updateCustomer(customer.id, v);
            setEditOpen(false);
          }}
        />
      </Modal>

      {/* Log modal */}
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Aloqa yozuvi qo'shish" size="lg">
        <InteractionForm
          defaultOperatorId={data.currentOperatorId}
          onCancel={() => setLogOpen(false)}
          onSubmit={(values) => {
            addInteraction(customer.id, values);
            if (values.statusChange) {
              updateCustomer(customer.id, { status: values.statusChange });
            }
            if (values.callbackDate) {
              updateCustomer(customer.id, { callbackDate: values.callbackDate });
            }
            setLogOpen(false);
          }}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Mijozni o'chirish"
        size="sm"
      >
        <p className="text-sm text-slate-700">
          <b>{customer.fullName}</b> mijoz va uning butun aloqa tarixi o'chiriladi. Bu amalni
          ortga qaytarib bo'lmaydi.
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setConfirmDelete(false)} className="btn-secondary">
            Bekor qilish
          </button>
          <button
            onClick={() => {
              deleteCustomer(customer.id);
              router.push("/mijozlar");
            }}
            className="btn-danger"
          >
            O'chirish
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
        {label}
      </div>
      <div className="text-sm text-slate-800">{value}</div>
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
