import { z } from "zod";
import { buildAssistantContext, compactAssistantContext, type AssistantContext } from "@/lib/assistant-context";
import { jsonError } from "@/lib/api";
import { callOpenRouter, OpenRouterMissingKeyError } from "@/lib/openrouter";

export const dynamic = "force-dynamic";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000)
});

const requestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(12)
});

function includesAny(text: string, tokens: string[]) {
  return tokens.some((token) => text.includes(token));
}

function formatMedicineList(items: any[], mapper: (item: any, index: number) => string) {
  if (items.length === 0) return "Aucun médicament correspondant dans les données actuelles.";
  return items.slice(0, 6).map(mapper).join("\n");
}

function fallbackAnswer(question: string, context: AssistantContext) {
  const q = question.toLowerCase();
  const criticalAlerts = context.alerts.filter((alert) => alert.severity === "CRITICAL");
  const topPredictions = [...context.predictions].sort((a, b) => b.riskScore - a.riskScore);

  if (includesAny(q, ["expire", "expiration", "expir", "قريب", "تنتهي", "youfa", "youfaw", "bch youfaw", "باش توفى"])) {
    return `Selon les données actuelles, les médicaments proches de l'expiration sont:\n${formatMedicineList(
      context.expiringSoonMedicines,
      (medicine, index) => `${index + 1}. ${medicine.name} — stock: ${medicine.stockQuantity}, expiration: ${medicine.expirationDate} (${medicine.daysUntilExpiration} jours).`
    )}\n\nRecommandation: prioriser la rotation de ces produits et éviter une nouvelle commande avant écoulement.`;
  }

  if (includesAny(q, ["faible", "low stock", "stock faible", "rupture", "run out", "نفذ", "يوفى", "toufa", "yefda"])) {
    const risks = topPredictions.filter((prediction) => (prediction.daysUntilStockout ?? 999) <= 7 || prediction.riskScore >= 60);
    return `Les médicaments les plus proches de rupture sont:\n${formatMedicineList(
      risks,
      (prediction, index) => `${index + 1}. ${prediction.medicineName} — risque ${prediction.riskScore}/100, stock estimé restant: ${prediction.daysUntilStockout ?? "non disponible"} jours, commande recommandée: ${prediction.recommendedOrderQty}.`
    )}\n\nPriorité: traiter d'abord le score le plus élevé et commander les quantités recommandées.`;
  }

  if (includesAny(q, ["alerte", "alert", "critical", "critique", "حرج"])) {
    return `Alertes critiques actuelles:\n${formatMedicineList(
      criticalAlerts,
      (alert, index) => `${index + 1}. ${alert.title} — ${alert.medicineName}: ${alert.message}`
    )}\n\nTotal alertes actives: ${context.analyticsSummary.activeAlertCount}.`;
  }

  if (includesAny(q, ["commander", "order", "reorder", "acheter", "نطلب", "commande"])) {
    const top = topPredictions[0];
    if (!top) return "Aucune recommandation de commande disponible dans les données actuelles.";
    return `À commander aujourd'hui en priorité: ${top.medicineName}.\nStockout estimé: ${top.daysUntilStockout ?? "non disponible"} jours.\nQuantité recommandée: ${top.recommendedOrderQty} unités.\nExplication: ${top.explanation}`;
  }

  return `Résumé actuel du stock:\n- Médicaments suivis: ${context.analyticsSummary.totalMedicines}\n- Ruptures: ${context.analyticsSummary.outOfStockCount}\n- Stocks faibles: ${context.analyticsSummary.lowStockCount}\n- Expirations < 30 jours: ${context.analyticsSummary.expiringSoonCount}\n- Alertes actives: ${context.analyticsSummary.activeAlertCount}\n\nRecommandation principale: traiter les alertes critiques puis commander les produits avec les scores IA les plus élevés.`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError("Invalid assistant messages", 422);
  }

  const context = await buildAssistantContext();
  const compactContext = compactAssistantContext(context);
  const lastUserMessage = [...parsed.data.messages].reverse().find((message) => message.role === "user");

  try {
    const answer = await callOpenRouter({
      messages: parsed.data.messages,
      context: compactContext
    });

    return Response.json({ answer, provider: "openrouter" });
  } catch (error) {
    const answer = fallbackAnswer(lastUserMessage?.content ?? "Résumé l'état du stock", context);
    const reason = error instanceof OpenRouterMissingKeyError ? "missing_openrouter_key" : "openrouter_fallback";
    return Response.json({ answer, provider: "local-fallback", reason });
  }
}
