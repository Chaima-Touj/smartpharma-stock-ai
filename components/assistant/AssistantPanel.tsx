"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, X } from "lucide-react";
import { AssistantMessage, type UiMessage } from "./AssistantMessage";
import { AssistantSuggestions } from "./AssistantSuggestions";

const welcome: UiMessage = {
  role: "assistant",
  content:
    "Bonjour, je suis SmartPharma Assistant. Pose-moi une question sur le stock, les alertes, les expirations, les ruptures ou les recommandations de commande."
};

export function AssistantPanel({ open, initialQuestion, onClose }: { open: boolean; initialQuestion?: string; onClose: () => void }) {
  const [messages, setMessages] = useState<UiMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastInitialQuestionRef = useRef<string | undefined>();

  const ask = useCallback(async (question?: string) => {
    const content = (question ?? input).trim();
    if (!content || loading) return;

    const nextMessages: UiMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-10) })
      });
      const payload = await response.json();
      setMessages([...nextMessages, { role: "assistant", content: payload.answer ?? "Je n'ai pas pu générer de réponse." }]);
    } catch {
      setMessages([...nextMessages, { role: "assistant", content: "Erreur réseau. Le contexte stock reste disponible, réessaie dans un instant." }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  useEffect(() => {
    if (!open || !initialQuestion || lastInitialQuestionRef.current === initialQuestion) return;
    lastInitialQuestionRef.current = initialQuestion;
    void ask(initialQuestion);
  }, [ask, initialQuestion, open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading]);

  if (!open) return null;

  return (
    <div className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-[440px] rounded-3xl border border-white/10 bg-[#07110f]/95 shadow-2xl shadow-black/50 backdrop-blur-xl sm:inset-x-auto sm:right-6 sm:mx-0">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-mint text-ink">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="font-black text-white">SmartPharma Assistant</p>
            <p className="text-xs text-white/45">Stock expert · OpenRouter ready</p>
          </div>
        </div>
        <button onClick={onClose} className="rounded-xl p-2 text-white/45 transition active:scale-95 hover:bg-white/10 hover:text-white" title="Close assistant">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div ref={scrollRef} className="max-h-[54vh] space-y-4 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <AssistantMessage key={`${message.role}-${index}`} message={message} />
        ))}
        {loading ? (
          <div className="flex items-center gap-2 text-sm font-semibold text-white/50">
            <Loader2 className="h-4 w-4 animate-spin text-mint" />
            Analyse du stock en cours...
          </div>
        ) : null}
      </div>
      <div className="border-t border-white/10 p-4">
        <AssistantSuggestions onPick={(question) => ask(question)} />
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void ask();
          }}
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={2}
            placeholder="Ask about alerts, stock, predictions..."
            className="min-h-12 flex-1 resize-none rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-sm font-semibold text-white outline-none placeholder:text-white/30 focus:border-mint/50"
          />
          <button disabled={loading} className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-ink transition active:scale-95 hover:bg-white disabled:opacity-50" title="Send">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
