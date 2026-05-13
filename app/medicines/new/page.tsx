import { AppShell } from "@/components/AppShell";
import { MedicineForm } from "@/components/MedicineForm";

export default function NewMedicinePage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Inventory onboarding</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">Add a medicine</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/52">
          Add the product once. SmartPharma will immediately compute risk, expiry alerts and reorder guidance.
        </p>
      </div>
      <MedicineForm />
    </AppShell>
  );
}
