import { differenceInCalendarDays } from "date-fns";
import { buildCategoryDistribution, buildConsumptionSeries } from "./analytics";
import { getActiveAlerts, getLatestPredictions, getMedicines, getMovements } from "./safe-data";

export type AssistantContext = Awaited<ReturnType<typeof buildAssistantContext>>;

function normalizeMedicine(medicine: any) {
  return {
    id: medicine.id,
    name: medicine.name,
    sku: medicine.sku,
    category: medicine.category,
    supplier: medicine.supplier,
    stockQuantity: medicine.stockQuantity,
    minimumThreshold: medicine.minimumThreshold,
    expirationDate: new Date(medicine.expirationDate).toISOString().slice(0, 10),
    daysUntilExpiration: differenceInCalendarDays(new Date(medicine.expirationDate), new Date()),
    unitPrice: Number(medicine.unitPrice)
  };
}

export async function buildAssistantContext() {
  const [medicinesRaw, alertsRaw, predictionsRaw, movements] = await Promise.all([
    getMedicines(),
    getActiveAlerts(),
    getLatestPredictions(),
    getMovements()
  ]);

  const medicines = medicinesRaw.map(normalizeMedicine);
  const lowStockMedicines = medicines.filter((medicine) => medicine.stockQuantity > 0 && medicine.stockQuantity <= medicine.minimumThreshold);
  const outOfStockMedicines = medicines.filter((medicine) => medicine.stockQuantity === 0);
  const expiringSoonMedicines = medicines
    .filter((medicine) => medicine.daysUntilExpiration >= 0 && medicine.daysUntilExpiration <= 30)
    .sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);
  const expiredMedicines = medicines.filter((medicine) => medicine.daysUntilExpiration < 0);

  const predictions = predictionsRaw.map((prediction: any) => ({
    medicineName: prediction.medicine.name,
    sku: prediction.medicine.sku,
    riskScore: prediction.riskScore,
    riskLevel: prediction.riskLevel,
    averageDailyDemand: prediction.averageDailyDemand,
    daysUntilStockout: prediction.daysUntilStockout,
    recommendedOrderQty: prediction.recommendedOrderQty,
    explanation: prediction.explanation
  }));

  const alerts = alertsRaw.map((alert: any) => ({
    type: alert.type,
    severity: alert.severity,
    title: alert.title,
    message: alert.message,
    medicineName: alert.medicine.name,
    sku: alert.medicine.sku,
    stockQuantity: alert.medicine.stockQuantity,
    minimumThreshold: alert.medicine.minimumThreshold
  }));

  const stockValue = medicines.reduce((sum, medicine) => sum + medicine.stockQuantity * medicine.unitPrice, 0);

  return {
    currentDate: new Date().toISOString().slice(0, 10),
    analyticsSummary: {
      totalMedicines: medicines.length,
      outOfStockCount: outOfStockMedicines.length,
      lowStockCount: lowStockMedicines.length,
      expiringSoonCount: expiringSoonMedicines.length,
      expiredCount: expiredMedicines.length,
      activeAlertCount: alerts.length,
      totalStockValue: Number(stockValue.toFixed(2)),
      consumptionLast14Days: buildConsumptionSeries(movements).slice(-7),
      stockByCategory: buildCategoryDistribution(medicinesRaw)
    },
    medicines,
    lowStockMedicines,
    outOfStockMedicines,
    expiringSoonMedicines,
    expiredMedicines,
    predictions,
    alerts
  };
}

export function compactAssistantContext(context: AssistantContext) {
  return JSON.stringify(context).slice(0, 18000);
}
