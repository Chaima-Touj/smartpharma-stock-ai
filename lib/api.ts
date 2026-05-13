export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function serializeMedicine(medicine: any) {
  return {
    ...medicine,
    unitPrice: Number(medicine.unitPrice)
  };
}
