import { prisma } from "./db";
import { demoStore } from "./demo-store";

const globalFallbackState = globalThis as unknown as { smartpharmaDbSkipUntil?: number };
const DB_TIMEOUT_MS = 650;
const DB_SKIP_MS = 60_000;

function shouldSkipDb() {
  return Date.now() < (globalFallbackState.smartpharmaDbSkipUntil ?? 0);
}

function markDbUnavailable() {
  globalFallbackState.smartpharmaDbSkipUntil = Date.now() + DB_SKIP_MS;
}

async function withTimeout<T>(operation: () => Promise<T>) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Database request timed out; using demo fallback")), DB_TIMEOUT_MS);
      })
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

export async function withDemoFallback<T>(operation: () => Promise<T>, fallback: () => T): Promise<T> {
  if (shouldSkipDb()) {
    return fallback();
  }

  try {
    return await withTimeout(operation);
  } catch (error) {
    markDbUnavailable();
    console.warn("SmartPharma demo fallback enabled:", error instanceof Error ? error.message : error);
    return fallback();
  }
}

export async function getMedicinesWithPredictions(): Promise<any[]> {
  return withDemoFallback(
    () => prisma.medicine.findMany({ orderBy: { updatedAt: "desc" }, include: { predictions: { orderBy: { computedAt: "desc" }, take: 1 } } }),
    () => demoStore.medicinesWithPredictions() as any
  );
}

export async function getMedicineById(id: string): Promise<any | null> {
  return withDemoFallback(
    () => prisma.medicine.findUnique({ where: { id }, include: { movements: { orderBy: { occurredAt: "desc" }, take: 20 }, predictions: { orderBy: { computedAt: "desc" }, take: 1 } } }),
    () => demoStore.medicine(id) as any
  );
}

export async function getActiveAlerts(): Promise<any[]> {
  return withDemoFallback(
    () => prisma.alert.findMany({ where: { isResolved: false }, include: { medicine: true }, orderBy: { createdAt: "desc" } }),
    () => demoStore.alerts() as any
  );
}

export async function getLatestPredictions(): Promise<any[]> {
  return withDemoFallback(
    () => prisma.prediction.findMany({ distinct: ["medicineId"], include: { medicine: true }, orderBy: [{ medicineId: "asc" }, { computedAt: "desc" }] }),
    () => demoStore.predictions() as any
  );
}

export async function getMedicines(): Promise<any[]> {
  return withDemoFallback(() => prisma.medicine.findMany(), () => demoStore.medicines() as any);
}

export async function getMovements(): Promise<any[]> {
  return withDemoFallback(() => prisma.stockMovement.findMany(), () => demoStore.movements() as any);
}
