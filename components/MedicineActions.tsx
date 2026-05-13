"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export function DeleteMedicineButton({ id }: { id: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    if (deleting || !confirm("Supprimer ce médicament ?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/medicines/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      onClick={remove}
      disabled={deleting}
      title="Supprimer"
      className="rounded-lg p-2 text-slate-400 transition active:scale-95 hover:bg-coral/10 hover:text-coral disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
