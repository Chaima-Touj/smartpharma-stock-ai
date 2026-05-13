import { differenceInDays, format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

// ---- Stock Status ----
export const computeStatus = (med) => {
  const daysToExpiry = differenceInDays(parseISO(med.expirationDate), new Date());
  if (med.quantity <= med.minQuantity * 0.5 || daysToExpiry <= 30) return 'critical';
  if (med.quantity <= med.minQuantity || daysToExpiry <= 90) return 'warning';
  return 'healthy';
};

// ---- AI Prediction ----
export const predictStockout = (med) => {
  if (!med.avgSalesPerDay || med.avgSalesPerDay === 0) {
    return { daysLeft: Infinity, risk: 'low', urgency: 'Aucun', recommendation: 'Stock stable' };
  }
  const daysLeft = Math.floor(med.quantity / med.avgSalesPerDay);
  const daysToExpiry = differenceInDays(parseISO(med.expirationDate), new Date());

  let risk, urgency, recommendation;
  if (daysLeft <= 3 || daysToExpiry <= 15) {
    risk = 'critical';
    urgency = 'URGENT';
    recommendation = `Commander immédiatement. Rupture dans ${daysLeft} jours.`;
  } else if (daysLeft <= 7 || daysToExpiry <= 45) {
    risk = 'high';
    urgency = 'Élevée';
    recommendation = `Commander sous 48h. ${daysLeft} jours de stock restants.`;
  } else if (daysLeft <= 14 || daysToExpiry <= 90) {
    risk = 'medium';
    urgency = 'Modérée';
    recommendation = `Planifier commande prochainement. ${daysLeft} jours de stock.`;
  } else {
    risk = 'low';
    urgency = 'Faible';
    recommendation = `Stock suffisant pour ${daysLeft} jours. Surveillance normale.`;
  }

  const restockQty = Math.ceil(med.avgSalesPerDay * 30 * 1.2); // 30 days + 20% buffer

  return {
    daysLeft,
    daysToExpiry: Math.max(0, daysToExpiry),
    risk,
    urgency,
    recommendation,
    restockQty,
    riskScore: Math.min(100, Math.round(100 - (daysLeft / 30) * 100)),
  };
};

// ---- Date Formatting ----
export const formatDate = (dateStr) => {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy', { locale: fr });
  } catch {
    return dateStr;
  }
};

export const daysUntilExpiry = (dateStr) => {
  try {
    return differenceInDays(parseISO(dateStr), new Date());
  } catch {
    return 0;
  }
};

// ---- Currency ----
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 2,
  }).format(amount);
};

// ---- Status Colors ----
export const statusConfig = {
  healthy: {
    label: 'Normal',
    color: 'text-success-400',
    bg: 'badge-success',
    glow: 'shadow-glow-green',
    dot: 'bg-success-400',
  },
  warning: {
    label: 'Attention',
    color: 'text-warning-400',
    bg: 'badge-warning',
    glow: 'shadow-glow-orange',
    dot: 'bg-warning-400',
  },
  critical: {
    label: 'Critique',
    color: 'text-danger-400',
    bg: 'badge-danger',
    glow: 'shadow-glow-red',
    dot: 'bg-danger-400',
  },
};

// ---- Risk Config ----
export const riskConfig = {
  low: { label: 'Faible', color: '#4ade80', bg: 'rgba(34,197,94,0.15)' },
  medium: { label: 'Modéré', color: '#fb923c', bg: 'rgba(249,115,22,0.15)' },
  high: { label: 'Élevé', color: '#f87171', bg: 'rgba(239,68,68,0.15)' },
  critical: { label: 'Critique', color: '#ef4444', bg: 'rgba(239,68,68,0.25)' },
};

// ---- Truncate ----
export const truncate = (str, n = 30) =>
  str.length > n ? str.slice(0, n) + '...' : str;

// ---- Categories & Suppliers (exported from here for convenience) ----
export { categories, suppliers } from '../data/mockData';
