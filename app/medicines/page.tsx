import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { AskAiButton } from "@/components/assistant/AskAiButton";
import { MedicineExplorer } from "@/components/MedicineExplorer";
import { getMedicinesWithPredictions } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const medicines = await getMedicinesWithPredictions();

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Inventory intelligence</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">Medicine portfolio</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/52">
            Search, triage, export and act on inventory with AI risk context embedded directly in the table.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AskAiButton question="Chnouma les médicaments eli stock mte3hom faible ?" />
          <Link href="/medicines/new" prefetch className="inline-flex items-center gap-2 rounded-xl bg-mint px-4 py-3 text-sm font-black text-ink transition active:scale-95 hover:bg-white">
            <Plus className="h-4 w-4" />
            Add medicine
          </Link>
        </div>
      </div>
      <MedicineExplorer medicines={medicines} />
    </AppShell>
  );
}
