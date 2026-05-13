import { prisma } from "@/lib/db";
import { serializeMedicine } from "@/lib/api";
import { getActiveAlerts } from "@/lib/safe-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const alerts = await getActiveAlerts();

  return Response.json(alerts.map((alert) => ({ ...alert, medicine: serializeMedicine(alert.medicine) })));
}
