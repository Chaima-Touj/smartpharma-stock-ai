import { prisma } from "@/lib/db";
import { jsonError, serializeMedicine } from "@/lib/api";
import { medicineSchema } from "@/lib/validation";
import { computePrediction } from "@/lib/prediction";
import { buildAlertsForMedicine } from "@/lib/alerts";
import { demoStore } from "@/lib/demo-store";
import { getMedicineById, withDemoFallback } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

type Context = { params: { id: string } };

async function refreshMedicineSignals(medicineId: string) {
  const medicine = await prisma.medicine.findUnique({
    where: { id: medicineId },
    include: { movements: true }
  });
  if (!medicine) return;

  const prediction = computePrediction(medicine, medicine.movements);
  await prisma.prediction.create({ data: { medicineId, ...prediction } });
  await prisma.alert.updateMany({ where: { medicineId, isResolved: false }, data: { isResolved: true } });

  for (const alert of buildAlertsForMedicine(medicine, prediction)) {
    await prisma.alert.create({ data: { medicineId, ...alert } });
  }
}

export async function GET(_: Request, { params }: Context) {
  const medicine = await getMedicineById(params.id);

  if (!medicine) return jsonError("Medicine not found", 404);
  return Response.json(serializeMedicine(medicine));
}

export async function PUT(request: Request, { params }: Context) {
  const body = await request.json();
  const parsed = medicineSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid medicine data", 422);
  }

  try {
    const medicine = await withDemoFallback<any>(
      async () => {
        const updated = await prisma.medicine.update({ where: { id: params.id }, data: parsed.data });
        await refreshMedicineSignals(updated.id);
        return updated;
      },
      () => demoStore.updateMedicine(params.id, parsed.data as any)
    );

    return Response.json(serializeMedicine(medicine));
  } catch {
    return jsonError("Unable to update this medicine", 400);
  }
}

export async function DELETE(_: Request, { params }: Context) {
  await withDemoFallback<any>(
    () => prisma.medicine.delete({ where: { id: params.id } }),
    () => {
      demoStore.deleteMedicine(params.id);
      return { id: params.id };
    }
  );
  return Response.json({ ok: true });
}
