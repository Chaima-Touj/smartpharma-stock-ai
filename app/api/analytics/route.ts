import { differenceInCalendarDays } from "date-fns";
import { prisma } from "@/lib/db";
import { buildCategoryDistribution, buildConsumptionSeries } from "@/lib/analytics";
import { getActiveAlerts, getLatestPredictions, getMedicines, getMovements } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const [medicines, movements, alerts, predictions] = await Promise.all([
    getMedicines(),
    getMovements(),
    getActiveAlerts(),
    getLatestPredictions()
  ]);

  const totalStockValue = medicines.reduce((sum, medicine) => sum + medicine.stockQuantity * Number(medicine.unitPrice), 0);
  const outOfStock = medicines.filter((medicine) => medicine.stockQuantity === 0).length;
  const lowStock = medicines.filter(
    (medicine) => medicine.stockQuantity > 0 && medicine.stockQuantity <= medicine.minimumThreshold
  ).length;
  const expiringSoon = medicines.filter((medicine) => {
    const days = differenceInCalendarDays(medicine.expirationDate, new Date());
    return days >= 0 && days <= 30;
  }).length;

  return Response.json({
    kpis: {
      totalMedicines: medicines.length,
      outOfStock,
      lowStock,
      expiringSoon,
      totalStockValue: Number(totalStockValue.toFixed(2))
    },
    consumption: buildConsumptionSeries(movements),
    categories: buildCategoryDistribution(medicines),
    alerts: alerts.slice(0, 8),
    topRisks: predictions.sort((a, b) => b.riskScore - a.riskScore).slice(0, 6)
  });
}
