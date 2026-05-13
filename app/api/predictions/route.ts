import { prisma } from "@/lib/db";
import { serializeMedicine } from "@/lib/api";
import { getLatestPredictions } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const predictions = await getLatestPredictions();

  return Response.json(
    predictions
      .map((prediction) => ({ ...prediction, medicine: serializeMedicine(prediction.medicine) }))
      .sort((a, b) => b.riskScore - a.riskScore)
  );
}
