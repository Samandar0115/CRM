"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import CustomerForm from "@/components/CustomerForm";
import { addCustomer, addInteraction, useAppData, useHydrated } from "@/lib/storage";

export default function NewCustomerPage() {
  const router = useRouter();
  const data = useAppData();
  const hydrated = useHydrated();

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  return (
    <div>
      <PageHeader
        title="Yangi mijoz qo'shish"
        breadcrumb={[{ label: "Mijozlar", href: "/mijozlar" }, { label: "Yangi" }]}
      />
      <div className="card p-6 max-w-5xl">
        <CustomerForm
          initial={{ assignedOperatorId: data.currentOperatorId }}
          submitLabel="Mijozni qo'shish"
          onCancel={() => router.push("/mijozlar")}
          onSubmit={(v) => {
            const c = addCustomer(v);
            addInteraction(c.id, {
              type: "izoh",
              operatorId: data.currentOperatorId,
              outcome: "Mijoz tizimga qo'shildi",
            });
            router.push(`/mijozlar/${c.id}`);
          }}
        />
      </div>
    </div>
  );
}
