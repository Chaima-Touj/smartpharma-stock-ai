import { AlertTriangle, Boxes, Coins, PackageX, TrendingUp } from "lucide-react";
import { differenceInCalendarDays } from "date-fns";
import { AppShell } from "@/components/AppShell";
import { AskAiButton } from "@/components/assistant/AskAiButton";
import { LazyCategoryChart, LazyConsumptionChart } from "@/components/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { AiInsightsPanel } from "@/components/premium/AiInsightsPanel";
import { MetricTile } from "@/components/premium/MetricTile";
import { buildCategoryDistribution, buildConsumptionSeries } from "@/lib/analytics";
import { buildAiInsights } from "@/lib/ai-insights";
import { getActiveAlerts, getLatestPredictions, getMedicines, getMovements } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

const severityLabel: Record<string, string> = {
  CRITICAL: "Critical",
  HIGH: "High",
  WARNING: "Watch",
  INFO: "Info"
};

export default async function DashboardPage() {
  const [medicines, movements, alerts, predictions] = await Promise.all([
    getMedicines(),
    getMovements(),
    getActiveAlerts(),
    getLatestPredictions()
  ]);

  const outOfStock = medicines.filter((medicine) => medicine.stockQuantity === 0).length;
  const lowStock = medicines.filter((medicine) => medicine.stockQuantity > 0 && medicine.stockQuantity <= medicine.minimumThreshold).length;
  const expiringSoon = medicines.filter((medicine) => {
    const days = differenceInCalendarDays(medicine.expirationDate, new Date());
    return days >= 0 && days <= 30;
  }).length;
  const stockValue = medicines.reduce((sum, medicine) => sum + medicine.stockQuantity * Number(medicine.unitPrice), 0);
  const sortedPredictions = [...predictions].sort((a, b) => b.riskScore - a.riskScore);
  const topRisk = sortedPredictions[0];
  const insights = buildAiInsights(predictions, alerts, medicines);

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Dashboard</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-white">Stock overview</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
            Monitor stock levels, expiration risk, shortage predictions and priority alerts.
          </p>
        </div>
        <AskAiButton question="Resume l'etat du stock et donne-moi les actions prioritaires." />
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricTile title="Medicines" value={medicines.length} detail="Active medicine references." icon={Boxes} />
        <MetricTile title="Out of stock" value={outOfStock} detail="Immediate stockout risk." icon={PackageX} tone="coral" />
        <MetricTile title="Low stock" value={lowStock} detail="Below minimum threshold." icon={AlertTriangle} tone="amber" />
        <MetricTile title="Stock value" value={`${stockValue.toFixed(0)} EUR`} detail={`${expiringSoon} expiring soon.`} icon={Coins} tone="slate" />
      </section>

      {topRisk ? (
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.055] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={topRisk.riskLevel} pulse={topRisk.riskLevel === "Critique"}>
                  Highest risk: {topRisk.riskScore}/100
                </Badge>
                <Badge tone="INFO">AI prediction</Badge>
              </div>
              <h3 className="mt-3 text-xl font-black text-white">{topRisk.medicine.name}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-white/55">{topRisk.explanation}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="text-2xl font-black text-white">{topRisk.daysUntilStockout ?? 0}</p>
                <p className="text-xs text-white/45">days left</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="text-2xl font-black text-white">{topRisk.recommendedOrderQty}</p>
                <p className="text-xs text-white/45">order qty</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-6">
        <AiInsightsPanel insights={insights} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-mint" />
            <h2 className="text-lg font-black text-white">Consumption trend</h2>
          </div>
          <LazyConsumptionChart data={buildConsumptionSeries(movements)} dark />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5">
          <h2 className="mb-3 text-lg font-black text-white">Stock by category</h2>
          <LazyCategoryChart data={buildCategoryDistribution(medicines)} />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.055]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-black text-white">Priority alerts</h2>
            <p className="text-sm text-white/50">The most urgent stock and expiration issues.</p>
          </div>
          <Badge tone="CRITICAL" pulse>
            {alerts.filter((alert) => alert.severity === "CRITICAL").length} critical
          </Badge>
        </div>
        <div className="divide-y divide-white/10">
          {alerts.slice(0, 6).map((alert) => (
            <div key={alert.id} className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-white">{alert.title} - {alert.medicine.name}</p>
                  <Badge tone={alert.severity} pulse={alert.severity === "CRITICAL"}>
                    {severityLabel[alert.severity] ?? alert.severity}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-white/50">{alert.message}</p>
              </div>
              <p className="text-sm font-black uppercase tracking-[0.12em] text-mint">{alert.type.replaceAll("_", " ")}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
