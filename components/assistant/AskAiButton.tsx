"use client";

import { Bot } from "lucide-react";

export function AskAiButton({ question = "Résume l’état du stock.", label = "Ask AI" }: { question?: string; label?: string }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new CustomEvent("smartpharma:open-assistant", { detail: question }))}
      className="inline-flex items-center gap-2 rounded-xl border border-mint/30 bg-mint/10 px-3 py-2 text-sm font-black text-mint transition active:scale-95 hover:bg-mint hover:text-ink"
    >
      <Bot className="h-4 w-4" />
      {label}
    </button>
  );
}
