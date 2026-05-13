"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Bot } from "lucide-react";

const AssistantPanel = dynamic(() => import("./AssistantPanel").then((mod) => mod.AssistantPanel), {
  ssr: false,
  loading: () => null
});

export function AssistantButton() {
  const [open, setOpen] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | undefined>();

  useEffect(() => {
    function handleOpen(event: Event) {
      const question = (event as CustomEvent<string>).detail;
      setPendingQuestion(question || undefined);
      setOpen(true);
    }
    window.addEventListener("smartpharma:open-assistant", handleOpen);
    return () => window.removeEventListener("smartpharma:open-assistant", handleOpen);
  }, []);

  return (
    <>
      <button
        onClick={() => {
          setPendingQuestion(undefined);
          setOpen(true);
        }}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-mint/30 bg-mint px-4 py-3 text-sm font-black text-ink shadow-lg shadow-black/20 transition active:scale-95 hover:bg-white"
      >
        <Bot className="h-5 w-5" />
        Ask AI
      </button>
      <AssistantPanel open={open} initialQuestion={pendingQuestion} onClose={() => setOpen(false)} />
    </>
  );
}
