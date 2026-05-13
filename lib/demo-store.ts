import { addDays, subDays } from "date-fns";
import { buildAlertsForMedicine } from "./alerts";
import { computePrediction } from "./prediction";

type DemoMedicine = {
  id: string;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  stockQuantity: number;
  minimumThreshold: number;
  expirationDate: Date;
  unitPrice: number;
  createdAt: Date;
  updatedAt: Date;
};

type DemoMovement = {
  id: string;
  medicineId: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  reason: string;
  occurredAt: Date;
  createdAt: Date;
};

type DemoPrediction = ReturnType<typeof computePrediction> & {
  id: string;
  medicineId: string;
  medicine?: DemoMedicine;
  computedAt: Date;
};

type DemoAlert = ReturnType<typeof buildAlertsForMedicine>[number] & {
  id: string;
  medicineId: string;
  medicine?: DemoMedicine;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const base = [
  ["Paracétamol 500mg", "MED-PARA-500", "Antalgique", "Sanofi", 240, 80, 180, 2.5, 8],
  ["Amoxicilline 1g", "MED-AMOX-1G", "Antibiotique", "GSK", 18, 35, 42, 6.9, 11],
  ["Ibuprofène 400mg", "MED-IBU-400", "Anti-inflammatoire", "Viatris", 64, 50, 25, 3.2, 4],
  ["Insuline Glargine", "MED-INS-GLA", "Diabète", "Novo Nordisk", 12, 20, 95, 38.5, 3],
  ["Oméprazole 20mg", "MED-OME-20", "Gastro-entérologie", "AstraZeneca", 160, 55, 310, 4.1, 6],
  ["Ventoline inhalateur", "MED-VENT-INH", "Respiratoire", "GSK", 9, 18, 18, 8.4, 5],
  ["Doliprane Enfant", "MED-DOL-ENF", "Pédiatrie", "Sanofi", 0, 24, 120, 3.8, 13],
  ["Azithromycine 500mg", "MED-AZI-500", "Antibiotique", "Pfizer", 31, 25, 14, 7.6, 3],
  ["Metformine 850mg", "MED-MET-850", "Diabète", "Merck", 210, 70, 260, 5.2, 7],
  ["Cétirizine 10mg", "MED-CET-10", "Allergologie", "Teva", 88, 40, -8, 2.9, 2],
  ["Losartan 50mg", "MED-LOS-50", "Cardiologie", "Sandoz", 46, 45, 75, 5.7, 4],
  ["Vitamine D3", "MED-VIT-D3", "Complément", "Bayer", 320, 90, 400, 3.4, 9]
] as const;

function createState() {
  const medicines: DemoMedicine[] = base.map((item, index) => ({
    id: `demo-${index + 1}`,
    name: item[0],
    sku: item[1],
    category: item[2],
    supplier: item[3],
    stockQuantity: item[4],
    minimumThreshold: item[5],
    expirationDate: addDays(new Date(), item[6]),
    unitPrice: item[7],
    createdAt: subDays(new Date(), 45),
    updatedAt: new Date()
  }));

  const movements: DemoMovement[] = [];
  medicines.forEach((medicine, index) => {
    const daily = base[index][8];
    for (let day = 30; day >= 1; day -= 3) {
      movements.push({
        id: `mov-${index}-${day}`,
        medicineId: medicine.id,
        type: "OUT",
        quantity: Math.max(1, daily + ((day + index) % 4) - 1),
        reason: "Vente comptoir",
        occurredAt: subDays(new Date(), day),
        createdAt: subDays(new Date(), day)
      });
    }
  });

  return { medicines, movements, predictions: [] as DemoPrediction[], alerts: [] as DemoAlert[] };
}

const globalStore = globalThis as unknown as { smartpharmaDemo?: ReturnType<typeof createState> };
const store = globalStore.smartpharmaDemo ?? createState();
globalStore.smartpharmaDemo = store;

function refreshSignals(medicineId?: string) {
  const target = medicineId ? store.medicines.filter((medicine) => medicine.id === medicineId) : store.medicines;
  if (!medicineId) {
    store.predictions = [];
    store.alerts = [];
  } else {
    store.predictions = store.predictions.filter((prediction) => prediction.medicineId !== medicineId);
    store.alerts = store.alerts.filter((alert) => alert.medicineId !== medicineId);
  }

  for (const medicine of target) {
    const movements = store.movements.filter((movement) => movement.medicineId === medicine.id);
    const prediction = computePrediction(medicine as any, movements as any);
    store.predictions.push({
      ...prediction,
      id: `pred-${medicine.id}-${Date.now()}`,
      medicineId: medicine.id,
      computedAt: new Date()
    });

    buildAlertsForMedicine(medicine as any, prediction).forEach((alert, index) => {
      store.alerts.push({
        ...alert,
        id: `alert-${medicine.id}-${index}-${Date.now()}`,
        medicineId: medicine.id,
        isResolved: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    });
  }
}

refreshSignals();

export const demoStore = {
  medicinesWithPredictions() {
    return store.medicines
      .map((medicine) => ({
        ...medicine,
        predictions: store.predictions.filter((prediction) => prediction.medicineId === medicine.id)
      }))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  },
  medicine(id: string) {
    const medicine = store.medicines.find((item) => item.id === id);
    if (!medicine) return null;
    return {
      ...medicine,
      movements: store.movements.filter((movement) => movement.medicineId === id),
      predictions: store.predictions.filter((prediction) => prediction.medicineId === id)
    };
  },
  createMedicine(data: Omit<DemoMedicine, "id" | "createdAt" | "updatedAt">) {
    if (store.medicines.some((medicine) => medicine.sku === data.sku)) {
      throw new Error("SKU already exists");
    }
    const medicine = { ...data, id: `demo-${crypto.randomUUID()}`, createdAt: new Date(), updatedAt: new Date() };
    store.medicines.push(medicine);
    refreshSignals(medicine.id);
    return medicine;
  },
  updateMedicine(id: string, data: Omit<DemoMedicine, "id" | "createdAt" | "updatedAt">) {
    const index = store.medicines.findIndex((medicine) => medicine.id === id);
    if (index === -1) throw new Error("Not found");
    store.medicines[index] = { ...store.medicines[index], ...data, updatedAt: new Date() };
    refreshSignals(id);
    return store.medicines[index];
  },
  deleteMedicine(id: string) {
    store.medicines = store.medicines.filter((medicine) => medicine.id !== id);
    store.movements = store.movements.filter((movement) => movement.medicineId !== id);
    store.predictions = store.predictions.filter((prediction) => prediction.medicineId !== id);
    store.alerts = store.alerts.filter((alert) => alert.medicineId !== id);
  },
  alerts() {
    return store.alerts
      .filter((alert) => !alert.isResolved)
      .map((alert) => ({ ...alert, medicine: store.medicines.find((medicine) => medicine.id === alert.medicineId)! }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },
  predictions() {
    return store.predictions
      .map((prediction) => ({ ...prediction, medicine: store.medicines.find((medicine) => medicine.id === prediction.medicineId)! }))
      .sort((a, b) => b.riskScore - a.riskScore);
  },
  movements() {
    return store.movements;
  },
  medicines() {
    return store.medicines;
  }
};
