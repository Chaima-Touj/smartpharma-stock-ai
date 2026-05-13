import type { Medicine, StockMovement } from "@prisma/client";
import { format, subDays } from "date-fns";

export function buildConsumptionSeries(movements: StockMovement[]) {
  return Array.from({ length: 14 }).map((_, index) => {
    const day = subDays(new Date(), 13 - index);
    const key = format(day, "dd/MM");
    const total = movements
      .filter((movement) => format(movement.occurredAt, "dd/MM") === key && movement.type === "OUT")
      .reduce((sum, movement) => sum + movement.quantity, 0);
    return { day: key, sorties: total };
  });
}

export function buildCategoryDistribution(medicines: Medicine[]) {
  const buckets = new Map<string, number>();
  for (const medicine of medicines) {
    buckets.set(medicine.category, (buckets.get(medicine.category) ?? 0) + medicine.stockQuantity);
  }
  return Array.from(buckets.entries()).map(([category, stock]) => ({ category, stock }));
}
