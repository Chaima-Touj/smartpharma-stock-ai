import type { Medicine, StockMovement } from "@prisma/client";
import { differenceInCalendarDays, subDays } from "date-fns";

export type PredictionResult = {
  averageDailyDemand: number;
  daysUntilStockout: number | null;
  recommendedOrderQty: number;
  riskScore: number;
  riskLevel: string;
  explanation: string;
};

type MedicineLike = Pick<Medicine, "stockQuantity" | "minimumThreshold" | "expirationDate" | "name">;
type MovementLike = Pick<StockMovement, "type" | "quantity" | "occurredAt">;

export function computePrediction(medicine: MedicineLike, movements: MovementLike[]): PredictionResult {
  const now = new Date();
  const recentOut = movements.filter(
    (movement) => movement.type === "OUT" && movement.occurredAt >= subDays(now, 30)
  );

  const last7 = recentOut.filter((movement) => movement.occurredAt >= subDays(now, 7));
  const last30Qty = recentOut.reduce((sum, movement) => sum + movement.quantity, 0);
  const last7Qty = last7.reduce((sum, movement) => sum + movement.quantity, 0);

  const average30 = last30Qty / 30;
  const average7 = last7Qty / 7;
  const averageDailyDemand = Math.max(0.15, average7 * 0.6 + average30 * 0.4);
  const daysUntilStockout =
    medicine.stockQuantity <= 0 ? 0 : Math.max(1, Math.floor(medicine.stockQuantity / averageDailyDemand));

  const expiresInDays = differenceInCalendarDays(medicine.expirationDate, now);
  const thresholdPressure = medicine.stockQuantity <= medicine.minimumThreshold ? 25 : 0;
  const stockoutPressure = Math.max(0, 45 - Math.min(daysUntilStockout, 45)) * 1.25;
  const expirationPressure = expiresInDays < 0 ? 35 : Math.max(0, 30 - expiresInDays) * 1.1;
  const riskScore = Math.min(100, Math.round(thresholdPressure + stockoutPressure + expirationPressure));

  const riskLevel =
    riskScore >= 80 ? "Critique" : riskScore >= 60 ? "Élevé" : riskScore >= 35 ? "Modéré" : "Faible";

  const recommendedOrderQty = Math.max(
    0,
    Math.ceil(averageDailyDemand * 30 * 1.2 + medicine.minimumThreshold - medicine.stockQuantity)
  );

  const explanation =
    `Demande moyenne estimée à ${averageDailyDemand.toFixed(1)} unité/jour. ` +
    `Stock disponible pour ${daysUntilStockout} jour(s), avec un seuil minimum de ${medicine.minimumThreshold}. ` +
    (expiresInDays < 30
      ? `Attention expiration dans ${expiresInDays} jour(s).`
      : "Expiration non prioritaire dans la fenêtre de 30 jours.");

  return {
    averageDailyDemand: Number(averageDailyDemand.toFixed(2)),
    daysUntilStockout,
    recommendedOrderQty,
    riskScore,
    riskLevel,
    explanation
  };
}
