"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import CustomerForm from "@/components/CustomerForm";
import { addCustomer, addInteraction, useHydrated } from "@/lib/storage";
import { useCurrentUser } from "@/lib/auth";

export default function NewCustomerPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useCurrentUser();

  if (!hydrated) return <div className="text-slate-500">Yuklanmoqda...</div>;

  return (
    <div>
      <PageHeader
        title="Yangi mijoz qo'shish"
        breadcrumb={[{ label: "Mijozlar", href: "/mijozlar" }, { label: "Yangi" }]}
      />
      <div className="card p-6 max-w-5xl">
        <CustomerForm
          initial={{ assignedOperatorId: user?.id }}
          submitLabel="Mijozni qo'shish"
          onCancel={() => router.push("/mijozlar")}
          onSubmit={(v) => {
            const c = addCustomer(v);
            addInteraction(c.id, {
              type: "izoh",
              operatorId: user?.id,
              outcome: "Mijoz tizimga qo'shildi",
            });
            router.push(`/mijozlar/${c.id}`);
          }}
        />
      </div>
    </div>
  );
}
