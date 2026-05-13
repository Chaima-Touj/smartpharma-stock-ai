import { PrismaClient, MovementType, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computePrediction } from "../lib/prediction";
import { buildAlertsForMedicine } from "../lib/alerts";

const prisma = new PrismaClient();

const medicines = [
  ["Paracétamol 500mg", "MED-PARA-500", "Antalgique", "Sanofi", 240, 80, 180, 2.5],
  ["Amoxicilline 1g", "MED-AMOX-1G", "Antibiotique", "GSK", 18, 35, 42, 6.9],
  ["Ibuprofène 400mg", "MED-IBU-400", "Anti-inflammatoire", "Viatris", 64, 50, 25, 3.2],
  ["Insuline Glargine", "MED-INS-GLA", "Diabète", "Novo Nordisk", 12, 20, 95, 38.5],
  ["Oméprazole 20mg", "MED-OME-20", "Gastro-entérologie", "AstraZeneca", 160, 55, 310, 4.1],
  ["Ventoline inhalateur", "MED-VENT-INH", "Respiratoire", "GSK", 9, 18, 18, 8.4],
  ["Doliprane Enfant", "MED-DOL-ENF", "Pédiatrie", "Sanofi", 0, 24, 120, 3.8],
  ["Azithromycine 500mg", "MED-AZI-500", "Antibiotique", "Pfizer", 31, 25, 14, 7.6],
  ["Metformine 850mg", "MED-MET-850", "Diabète", "Merck", 210, 70, 260, 5.2],
  ["Cétirizine 10mg", "MED-CET-10", "Allergologie", "Teva", 88, 40, -8, 2.9],
  ["Losartan 50mg", "MED-LOS-50", "Cardiologie", "Sandoz", 46, 45, 75, 5.7],
  ["Vitamine D3", "MED-VIT-D3", "Complément", "Bayer", 320, 90, 400, 3.4]
] as const;

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function movementDemand(index: number) {
  return [8, 11, 4, 3, 6, 5, 13, 3, 7, 2, 4, 9][index] ?? 4;
}

async function main() {
  await prisma.prediction.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      {
        name: "Admin SmartPharma",
        email: "admin@smartpharma.ai",
        passwordHash: await bcrypt.hash("admin1234", 10),
        role: UserRole.ADMIN
      },
      {
        name: "Pharmacien Démo",
        email: "pharmacien@smartpharma.ai",
        passwordHash: await bcrypt.hash("demo1234", 10),
        role: UserRole.PHARMACIST
      }
    ]
  });

  for (const [index, item] of medicines.entries()) {
    const [name, sku, category, supplier, stockQuantity, minimumThreshold, expiresInDays, unitPrice] = item;
    const medicine = await prisma.medicine.create({
      data: {
        name,
        sku,
        category,
        supplier,
        stockQuantity,
        minimumThreshold,
        expirationDate: daysFromNow(expiresInDays),
        unitPrice
      }
    });

    const daily = movementDemand(index);
    for (let day = 30; day >= 1; day -= 3) {
      await prisma.stockMovement.create({
        data: {
          medicineId: medicine.id,
          type: MovementType.OUT,
          quantity: Math.max(1, daily + ((day + index) % 4) - 1),
          reason: "Vente comptoir",
          occurredAt: daysFromNow(-day)
        }
      });
    }
    await prisma.stockMovement.create({
      data: {
        medicineId: medicine.id,
        type: MovementType.IN,
        quantity: Math.max(20, daily * 20),
        reason: "Réapprovisionnement fournisseur",
        occurredAt: daysFromNow(-35)
      }
    });
  }

  const allMedicines = await prisma.medicine.findMany({ include: { movements: true } });
  for (const medicine of allMedicines) {
    const prediction = computePrediction(medicine, medicine.movements);
    await prisma.prediction.create({ data: { medicineId: medicine.id, ...prediction } });

    const alerts = buildAlertsForMedicine(medicine, prediction);
    for (const alert of alerts) {
      await prisma.alert.create({ data: { medicineId: medicine.id, ...alert } });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
