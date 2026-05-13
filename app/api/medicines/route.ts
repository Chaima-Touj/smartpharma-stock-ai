import { prisma } from "@/lib/db";
import { jsonError, serializeMedicine } from "@/lib/api";
import { medicineSchema } from "@/lib/validation";
import { computePrediction } from "@/lib/prediction";
import { buildAlertsForMedicine } from "@/lib/alerts";
import { demoStore } from "@/lib/demo-store";
import { getMedicinesWithPredictions, withDemoFallback } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase();
  const category = searchParams.get("category");

  let medicines = await getMedicinesWithPredictions();
  if (category && category !== "all") {
    medicines = medicines.filter((medicine) => medicine.category === category);
  }
  if (query) {
    medicines = medicines.filter((medicine) =>
      [medicine.name, medicine.sku, medicine.supplier].some((value) => value.toLowerCase().includes(query))
    );
  }

  return Response.json(medicines.map(serializeMedicine));
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = medicineSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid medicine data", 422);
  }

  try {
    const medicine = await withDemoFallback<any>(
      async () => {
        const created = await prisma.medicine.create({ data: parsed.data });
        const prediction = computePrediction(created, []);
        await prisma.prediction.create({ data: { medicineId: created.id, ...prediction } });

        for (const alert of buildAlertsForMedicine(created, prediction)) {
          await prisma.alert.create({ data: { medicineId: created.id, ...alert } });
        }

        return created;
      },
      () => demoStore.createMedicine(parsed.data as any)
    );

    return Response.json(serializeMedicine(medicine), { status: 201 });
  } catch {
    return jsonError("Unable to create medicine. Check that the SKU is unique.", 409);
  }
}
