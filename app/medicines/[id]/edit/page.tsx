import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { MedicineForm } from "@/components/MedicineForm";
import { getMedicineById } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export default async function EditMedicinePage({ params }: { params: { id: string } }) {
  const medicine = await getMedicineById(params.id);
  if (!medicine) notFound();

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Inventory update</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">Edit {medicine.name}</h2>
      </div>
      <MedicineForm
        initial={{
          id: medicine.id,
          name: medicine.name,
          sku: medicine.sku,
          category: medicine.category,
          supplier: medicine.supplier,
          stockQuantity: medicine.stockQuantity,
          minimumThreshold: medicine.minimumThreshold,
          expirationDate: medicine.expirationDate.toISOString().slice(0, 10),
          unitPrice: Number(medicine.unitPrice)
        }}
      />
    </AppShell>
  );
}
