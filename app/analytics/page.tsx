import { BrainCircuit, Grid3X3, PackageCheck, ShoppingCart, TimerReset } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { AskAiButton } from "@/components/assistant/AskAiButton";
import { Badge } from "@/components/ui/Badge";
import { LazyCategoryChart, LazyConsumptionChart } from "@/components/LazyCharts";
import { AiInsightsPanel } from "@/components/premium/AiInsightsPanel";
import { MetricTile } from "@/components/premium/MetricTile";
import { RiskMeter } from "@/components/premium/RiskMeter";
import { buildCategoryDistribution, buildConsumptionSeries } from "@/lib/analytics";
import { buildAiInsights } from "@/lib/ai-insights";
import { getActiveAlerts, getLatestPredictions, getMedicines, getMovements } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [predictions, medicines, movements, alerts] = await Promise.all([
    getLatestPredictions(),
    getMedicines(),
    getMovements(),
    getActiveAlerts()
  ]);

  const sorted = predictions.sort((a, b) => b.riskScore - a.riskScore);
  const recommendedTotal = sorted.reduce((sum, prediction) => sum + prediction.recommendedOrderQty, 0);
  const critical = sorted.filter((prediction) => prediction.riskScore >= 80).length;
  const averageDemand = sorted.reduce((sum, prediction) => sum + prediction.averageDailyDemand, 0) / Math.max(1, sorted.length);
  const insights = buildAiInsights(predictions, alerts, medicines);

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Predictive analytics</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">AI inventory cockpit</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/52">
          Demand signals, risk scoring, anomaly detection and reorder recommendations in one operating view.
        </p>
        <div className="mt-4">
          <AskAiButton question="Which medicines will run out this week and what should I order today?" />
        </div>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        <MetricTile title="Critical risks" value={critical} detail="Medicines in the red zone." icon={BrainCircuit} tone="coral" />
        <MetricTile title="Suggested order" value={recommendedTotal} detail="Total AI-recommended reorder quantity." icon={ShoppingCart} tone="amber" />
        <MetricTile title="Demand velocity" value={averageDemand.toFixed(1)} detail="Average units/day across portfolio." icon={TimerReset} />
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
          <h3 className="text-lg font-black text-white">Demand trend</h3>
          <LazyConsumptionChart data={buildConsumptionSeries(movements)} dark />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
          <h3 className="text-lg font-black text-white">Portfolio distribution</h3>
          <LazyCategoryChart data={buildCategoryDistribution(medicines)} />
        </div>
      </section>
      <section className="mt-6">
        <AiInsightsPanel insights={insights} />
      </section>
      <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
        <div className="mb-5 flex items-center gap-2">
          <Grid3X3 className="h-5 w-5 text-mint" />
          <h3 className="text-lg font-black text-white">Risk heatmap</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sorted.slice(0, 9).map((prediction) => (
            <article key={prediction.id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-white">{prediction.medicine.name}</p>
                  <p className="mt-1 text-xs text-white/40">{prediction.daysUntilStockout ?? 0} days until stockout</p>
                </div>
                <Badge tone={prediction.riskLevel}>{prediction.riskLevel}</Badge>
              </div>
              <div className="mt-4">
                <RiskMeter score={prediction.riskScore} label="AI risk" />
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm font-bold text-mint">
                <PackageCheck className="h-4 w-4" />
                Order {prediction.recommendedOrderQty} units
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
