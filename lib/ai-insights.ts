type MedicineLike = {
  name: string;
  stockQuantity: number;
  minimumThreshold: number;
  unitPrice: number | { toString(): string };
};

type PredictionLike = {
  medicine: MedicineLike;
  riskScore: number;
  riskLevel: string;
  daysUntilStockout: number | null;
  recommendedOrderQty: number;
  averageDailyDemand: number;
};

type AlertLike = {
  type: string;
  severity: string;
  medicine: MedicineLike;
};

export type AiInsight = {
  title: string;
  recommendation: string;
  impact: string;
  priority: "P0" | "P1" | "P2";
  tone: "CRITICAL" | "HIGH" | "WARNING" | "INFO";
};

function money(value: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

export function buildAiInsights(predictions: PredictionLike[], alerts: AlertLike[], medicines: MedicineLike[]): AiInsight[] {
  const sorted = [...predictions].sort((a, b) => b.riskScore - a.riskScore);
  const critical = sorted.filter((prediction) => prediction.riskScore >= 80);
  const stockoutAlerts = alerts.filter((alert) => alert.type === "STOCKOUT_RISK" || alert.type === "LOW_STOCK");
  const expiringAlerts = alerts.filter((alert) => alert.type === "EXPIRING_SOON" || alert.type === "EXPIRED");
  const stockValue = medicines.reduce((sum, medicine) => sum + medicine.stockQuantity * Number(medicine.unitPrice), 0);

  const insights: AiInsight[] = [];
  const firstCritical = critical[0] ?? sorted[0];

  if (firstCritical) {
    insights.push({
      title: "Réapprovisionnement prioritaire détecté",
      recommendation: `Commander ${firstCritical.recommendedOrderQty} unité(s) de ${firstCritical.medicine.name} avant la prochaine vague de ventes.`,
      impact: `${firstCritical.daysUntilStockout ?? 0} jour(s) avant rupture estimée, score IA ${firstCritical.riskScore}/100.`,
      priority: "P0",
      tone: "CRITICAL"
    });
  }

  if (stockoutAlerts.length > 0) {
    insights.push({
      title: "Risque opérationnel immédiat",
      recommendation: `Traiter ${stockoutAlerts.length} alerte(s) de stock faible ou rupture imminente avant la fermeture.`,
      impact: "Réduit les ventes perdues et les substitutions non maîtrisées au comptoir.",
      priority: "P1",
      tone: "HIGH"
    });
  }

  if (expiringAlerts.length > 0) {
    insights.push({
      title: "Plan anti-gaspillage",
      recommendation: `Mettre en avant ${expiringAlerts.length} produit(s) proches de l'expiration dans une action de déstockage contrôlée.`,
      impact: "Diminue les pertes financières et sécurise le retrait des produits expirés.",
      priority: "P1",
      tone: "WARNING"
    });
  }

  insights.push({
    title: "Pilotage financier du stock",
    recommendation: "Concentrer les commandes sur les médicaments à forte rotation avant d'élargir le panier fournisseur.",
    impact: `${money(stockValue)} de stock suivi avec arbitrage IA entre disponibilité, cash immobilisé et expiration.`,
    priority: "P2",
    tone: "INFO"
  });

  return insights.slice(0, 4);
}
