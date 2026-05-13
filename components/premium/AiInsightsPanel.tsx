import { BrainCircuit, Sparkles } from "lucide-react";
import { PriorityBadge } from "@/components/ui/Badge";
import type { AiInsight } from "@/lib/ai-insights";

export function AiInsightsPanel({ insights }: { insights: AiInsight[] }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-mint" />
            <h2 className="text-lg font-black text-white">AI Insights</h2>
          </div>
          <p className="mt-1 text-sm text-white/50">Automatic recommendations for the next 24 hours.</p>
        </div>
        <Sparkles className="h-5 w-5 text-amber" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {insights.map((insight) => (
          <article key={insight.title} className="rounded-2xl border border-white/10 bg-black/15 p-4 transition hover:border-mint/30 hover:bg-white/[0.07]">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-black text-white">{insight.title}</h3>
              <PriorityBadge priority={insight.priority} />
            </div>
            <p className="mt-3 text-sm font-semibold leading-5 text-white/78">{insight.recommendation}</p>
            <p className="mt-2 text-sm leading-5 text-white/48">{insight.impact}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
