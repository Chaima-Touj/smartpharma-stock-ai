import type { AlertSeverity, AlertType, Medicine } from "@prisma/client";
import { differenceInCalendarDays } from "date-fns";
import type { PredictionResult } from "./prediction";

type MedicineLike = Pick<Medicine, "name" | "stockQuantity" | "minimumThreshold" | "expirationDate">;

export type AlertInput = {
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
};

export function buildAlertsForMedicine(medicine: MedicineLike, prediction: PredictionResult): AlertInput[] {
  const alerts: AlertInput[] = [];
  const expiresInDays = differenceInCalendarDays(medicine.expirationDate, new Date());

  if (medicine.stockQuantity <= medicine.minimumThreshold && medicine.stockQuantity > 0) {
    alerts.push({
      type: "LOW_STOCK",
      severity: medicine.stockQuantity <= Math.floor(medicine.minimumThreshold / 2) ? "HIGH" : "WARNING",
      title: "Stock faible",
      message: `${medicine.name} est sous le seuil minimum (${medicine.stockQuantity}/${medicine.minimumThreshold}).`
    });
  }

  if (prediction.daysUntilStockout !== null && prediction.daysUntilStockout <= 7) {
    alerts.push({
      type: "STOCKOUT_RISK",
      severity: prediction.daysUntilStockout <= 3 ? "CRITICAL" : "HIGH",
      title: "Rupture imminente",
      message: `${medicine.name} risque une rupture dans ${prediction.daysUntilStockout} jour(s).`
    });
  }

  if (expiresInDays < 0) {
    alerts.push({
      type: "EXPIRED",
      severity: "CRITICAL",
      title: "Médicament expiré",
      message: `${medicine.name} a expiré et doit être retiré du stock.`
    });
  } else if (expiresInDays <= 30) {
    alerts.push({
      type: "EXPIRING_SOON",
      severity: expiresInDays <= 15 ? "HIGH" : "WARNING",
      title: "Expiration proche",
      message: `${medicine.name} expire dans ${expiresInDays} jour(s).`
    });
  }

  return alerts;
}
