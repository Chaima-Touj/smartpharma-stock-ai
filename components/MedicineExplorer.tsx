"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Pencil, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DeleteMedicineButton } from "@/components/MedicineActions";

type Medicine = {
  id: string;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  stockQuantity: number;
  minimumThreshold: number;
  expirationDate: string | Date;
  predictions?: Array<{ riskLevel: string; riskScore: number; recommendedOrderQty: number; daysUntilStockout: number | null }>;
};

export function MedicineExplorer({ medicines }: { medicines: Medicine[] }) {
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState("all");
  const categories = useMemo(() => Array.from(new Set(medicines.map((medicine) => medicine.category))), [medicines]);
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return medicines.filter((medicine) => {
      const prediction = medicine.predictions?.[0];
      const matchesQuery = [medicine.name, medicine.sku, medicine.supplier, medicine.category]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesCategory = category === "all" || medicine.category === category;
      const matchesRisk = risk === "all" || prediction?.riskLevel === risk;
      return matchesQuery && matchesCategory && matchesRisk;
    });
  }, [category, medicines, query, risk]);

  const csv = useMemo(
    () =>
      encodeURIComponent(
        ["name,sku,category,supplier,stock,threshold,risk"]
          .concat(
            filtered.map(
              (medicine) =>
                `${medicine.name},${medicine.sku},${medicine.category},${medicine.supplier},${medicine.stockQuantity},${medicine.minimumThreshold},${medicine.predictions?.[0]?.riskLevel ?? "NA"}`
            )
          )
          .join("\n")
      ),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-xl">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search medicine, SKU, supplier..."
              className="w-full rounded-xl border border-white/10 bg-black/20 px-10 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-white/30 focus:border-mint/50"
            />
          </label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm font-bold text-white outline-none">
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select value={risk} onChange={(event) => setRisk(event.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm font-bold text-white outline-none">
            <option value="all">All risks</option>
            <option value="Critique">Critical</option>
            <option value="Élevé">High</option>
            <option value="Modéré">Moderate</option>
            <option value="Faible">Low</option>
          </select>
          <a href={`data:text/csv;charset=utf-8,${csv}`} download="smartpharma-inventory.csv" className="inline-flex items-center justify-center gap-2 rounded-xl bg-mint px-4 py-3 text-sm font-black text-ink transition hover:bg-white">
            <Download className="h-4 w-4" />
            CSV
          </a>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white/42">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {filtered.length} results · instant filters · export ready
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] shadow-2xl shadow-black/10 backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.04] text-xs uppercase tracking-[0.14em] text-white/42">
              <tr>
                <th className="px-4 py-4">Medicine</th>
                <th className="px-4 py-4">SKU</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Stock health</th>
                <th className="px-4 py-4">Expiration</th>
                <th className="px-4 py-4">AI risk</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((medicine) => {
                const prediction = medicine.predictions?.[0];
                const stockRatio = Math.min(100, Math.round((medicine.stockQuantity / Math.max(1, medicine.minimumThreshold * 2)) * 100));
                return (
                  <tr key={medicine.id} className="transition hover:bg-white/[0.04]">
                    <td className="px-4 py-4">
                      <p className="font-black text-white">{medicine.name}</p>
                      <p className="mt-1 text-xs font-semibold text-white/42">{medicine.supplier}</p>
                    </td>
                    <td className="px-4 py-4 font-semibold text-white/65">{medicine.sku}</td>
                    <td className="px-4 py-4 text-white/65">{medicine.category}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-white">{medicine.stockQuantity}</span>
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-mint" style={{ width: `${stockRatio}%` }} />
                        </div>
                        <span className="text-xs text-white/40">min {medicine.minimumThreshold}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-white/65">{new Date(medicine.expirationDate).toLocaleDateString("fr-FR")}</td>
                    <td className="px-4 py-4">
                      {prediction ? <Badge tone={prediction.riskLevel} pulse={prediction.riskLevel === "Critique"}>{prediction.riskLevel} · {prediction.riskScore}</Badge> : null}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Link title="Edit" prefetch href={`/medicines/${medicine.id}/edit`} className="rounded-xl p-2 text-white/45 transition active:scale-95 hover:bg-white/10 hover:text-mint">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <DeleteMedicineButton id={medicine.id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
