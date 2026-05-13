"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type MedicineFormData = {
  id?: string;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  stockQuantity: number;
  minimumThreshold: number;
  expirationDate: string;
  unitPrice: number;
};

const empty: MedicineFormData = {
  name: "",
  sku: "",
  category: "",
  supplier: "",
  stockQuantity: 0,
  minimumThreshold: 10,
  expirationDate: new Date().toISOString().slice(0, 10),
  unitPrice: 1
};

export function MedicineForm({ initial }: { initial?: MedicineFormData }) {
  const router = useRouter();
  const [form, setForm] = useState<MedicineFormData>(initial ?? empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch(initial?.id ? `/api/medicines/${initial.id}` : "/api/medicines", {
      method: initial?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    setSaving(false);
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error ?? "Save failed");
      return;
    }
    router.push("/medicines");
    router.refresh();
  }

  function update(name: keyof MedicineFormData, value: string) {
    setForm((current) => ({
      ...current,
      [name]: ["stockQuantity", "minimumThreshold", "unitPrice"].includes(name) ? Number(value) : value
    }));
  }

  const input = "mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-white/30 focus:border-mint/50";
  const label = "text-sm font-bold text-white/68";

  return (
    <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/10 backdrop-blur-xl">
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ["name", "Medicine name"],
          ["sku", "Code / SKU"],
          ["category", "Category"],
          ["supplier", "Lab / supplier"]
        ].map(([name, text]) => (
          <label key={name} className={label}>
            {text}
            <input className={input} value={String(form[name as keyof MedicineFormData])} onChange={(event) => update(name as keyof MedicineFormData, event.target.value)} required />
          </label>
        ))}
        <label className={label}>
          Quantity in stock
          <input className={input} type="number" min="0" value={form.stockQuantity} onChange={(event) => update("stockQuantity", event.target.value)} />
        </label>
        <label className={label}>
          Minimum threshold
          <input className={input} type="number" min="1" value={form.minimumThreshold} onChange={(event) => update("minimumThreshold", event.target.value)} />
        </label>
        <label className={label}>
          Expiration date
          <input className={input} type="date" value={form.expirationDate} onChange={(event) => update("expirationDate", event.target.value)} />
        </label>
        <label className={label}>
          Unit price
          <input className={input} type="number" min="0.01" step="0.01" value={form.unitPrice} onChange={(event) => update("unitPrice", event.target.value)} />
        </label>
      </div>
      {error ? <p className="mt-4 rounded-xl border border-coral/20 bg-coral/10 px-3 py-2 text-sm font-bold text-coral">{error}</p> : null}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-white/70 transition active:scale-95 hover:bg-white/10">
          Cancel
        </button>
        <button disabled={saving} className="rounded-xl bg-mint px-4 py-2 text-sm font-black text-ink transition active:scale-95 hover:bg-white disabled:opacity-60">
          {saving ? "Saving..." : "Save medicine"}
        </button>
      </div>
    </form>
  );
}
