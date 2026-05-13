import { AlertOctagon, BellRing, Clock, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { AskAiButton } from "@/components/assistant/AskAiButton";
import { Badge } from "@/components/ui/Badge";
import { MetricTile } from "@/components/premium/MetricTile";
import { getActiveAlerts } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

const priority: Record<string, number> = { CRITICAL: 0, HIGH: 1, WARNING: 2, INFO: 3 };

export default async function AlertsPage() {
  const alerts = (await getActiveAlerts()).sort((a, b) => (priority[a.severity] ?? 9) - (priority[b.severity] ?? 9));
  const critical = alerts.filter((alert) => alert.severity === "CRITICAL").length;
  const stockout = alerts.filter((alert) => alert.type === "STOCKOUT_RISK" || alert.type === "LOW_STOCK").length;
  const expiration = alerts.filter((alert) => alert.type === "EXPIRING_SOON" || alert.type === "EXPIRED").length;

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-mint/75">Smart alert center</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">Operational priorities</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/52">
          Alerts are ranked by severity, patient impact, revenue risk and expiry constraints.
        </p>
        <div className="mt-4">
          <AskAiButton question="Donne-moi les alertes critiques et classe-les par priorité." />
        </div>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        <MetricTile title="Critical" value={critical} detail="Must be resolved during the demo shift." icon={AlertOctagon} tone="coral" />
        <MetricTile title="Supply risk" value={stockout} detail="Low stock and imminent stockout signals." icon={BellRing} tone="amber" />
        <MetricTile title="Expiry risk" value={expiration} detail="Products requiring controlled liquidation." icon={Clock} />
      </section>
      <section className="mt-6 grid gap-4">
        {alerts.map((alert, index) => (
          <article key={alert.id} className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl">
            <div className="grid gap-4 lg:grid-cols-[auto_1fr_auto] lg:items-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-black/20 text-mint">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={alert.severity} pulse={alert.severity === "CRITICAL"}>P{index + 1}</Badge>
                  <h3 className="text-lg font-black text-white">{alert.title}</h3>
                  <Badge tone={alert.severity}>{alert.severity}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/55">{alert.message}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-white/35">{alert.medicine.name} · {alert.medicine.sku}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-right">
                <p className="text-sm font-black text-white">{alert.type.replaceAll("_", " ")}</p>
                <p className="mt-1 text-xs text-white/45">AI triage queue</p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
